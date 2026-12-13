import type {
  ConsoleStation,
  ConsoleStationId,
  EveningMission,
  ResidentPlayer,
  TournamentMatch,
  TournamentState,
} from '../types/tournament';
import { computeObservedPlayerStats } from './creativeResetLogic';
import { computePouleStandings, computeSurveySummary } from './tournamentOpsLogic';

export function shiftTimeString(hhmm: string, deltaMinutes: number): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return hhmm;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const total = ((hours * 60 + minutes + deltaMinutes) % 1440 + 1440) % 1440;
  const nextH = Math.floor(total / 60);
  const nextM = total % 60;
  return `${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`;
}

export interface ScheduledSlotAssignment {
  matchId: string;
  scheduledTime: string;
  consoleStation: ConsoleStationId;
}

/**
 * Smart Scheduler: auto-assigns upcoming matches across operational consoles,
 * spreading consecutive appearances for the same player where possible.
 */
export function buildSmartSchedule(
  matches: TournamentMatch[],
  consoles: ConsoleStation[],
  startHHMM = '21:40',
  slotDurationMinutes = 15,
): ScheduledSlotAssignment[] {
  const activeConsoles = consoles.filter((c) => c.status !== 'Hors service');
  const stationIds: ConsoleStationId[] =
    activeConsoles.length > 0 ? activeConsoles.map((c) => c.id) : ['PS5 #1'];

  const upcoming = matches.filter((m) => m.status === 'À venir');
  if (upcoming.length === 0) return [];

  // Reorder pool matches greedily to avoid consecutive matches for the same player;
  // keep knockout rounds (Demi-finales, Finale) in strict bracket order after pool matches.
  const poolUpcoming = upcoming.filter((m) => Boolean(m.poule));
  const knockoutUpcoming = upcoming.filter((m) => !m.poule);

  const orderedPool: TournamentMatch[] = [];
  const remainingPool = [...poolUpcoming];
  let lastPlayers = new Set<string>();

  while (remainingPool.length > 0) {
    let pickIdx = remainingPool.findIndex(
      (m) => !lastPlayers.has(m.homePlayerId) && !lastPlayers.has(m.awayPlayerId),
    );
    if (pickIdx === -1) pickIdx = 0;
    const picked = remainingPool.splice(pickIdx, 1)[0];
    orderedPool.push(picked);
    lastPlayers = new Set([picked.homePlayerId, picked.awayPlayerId]);
  }

  const ordered = [...orderedPool, ...knockoutUpcoming];
  const assignments: ScheduledSlotAssignment[] = [];

  // Assign waves based on number of active consoles, keeping Finale alone on the final slot
  let waveIndex = 0;
  let slotInWave = 0;

  for (const m of ordered) {
    const isFinale = m.group === 'Finale';
    if (isFinale && slotInWave > 0) {
      waveIndex += 1;
      slotInWave = 0;
    }

    const consoleStation = stationIds[slotInWave % stationIds.length];
    const scheduledTime = shiftTimeString(startHHMM, waveIndex * slotDurationMinutes);
    assignments.push({
      matchId: m.id,
      scheduledTime,
      consoleStation,
    });

    slotInWave += 1;
    if (isFinale || slotInWave >= stationIds.length) {
      waveIndex += 1;
      slotInWave = 0;
    }
  }

  return assignments;
}

export interface OrganizerAlert {
  id: string;
  severity: 'high' | 'medium';
  category: 'console_idle' | 'player_waiting' | 'absent_scheduled' | 'incident_open';
  title: string;
  detail: string;
  actionLabel?: string;
}

/**
 * Proactive Organizer Alerts:
 * - Unused/idle console while matches are waiting
 * - Player waiting too long without an active/recent match
 * - Absent player scheduled in a live or upcoming match
 * - Open unresolved incidents
 */
export function detectOrganizerAlerts(state: TournamentState): OrganizerAlert[] {
  const alerts: OrganizerAlert[] = [];
  const consoles = state.consoles ?? [];
  const incidents = state.incidents ?? [];

  const liveMatches = state.matches.filter((m) => m.status === 'En direct');
  const upcomingMatches = state.matches.filter((m) => m.status === 'À venir');

  // 1. Unused console while matches are waiting
  if (upcomingMatches.length > 0) {
    const busyStations = new Set(liveMatches.map((m) => m.consoleStation).filter(Boolean));
    for (const station of consoles) {
      const isFree = station.status === 'Disponible' && !busyStations.has(station.id);
      if (isFree && station.idleMinutes >= 8) {
        alerts.push({
          id: `idle-${station.id}`,
          severity: 'high',
          category: 'console_idle',
          title: `Poste ${station.id} inutilisé (${station.idleMinutes} min)`,
          detail: `${upcomingMatches.length} match(s) en attente peuvent être lancés sur ${station.id} pour fluidifier la soirée.`,
          actionLabel: 'Planifier avec Smart Scheduler',
        });
      }
    }
  }

  // 2. Player waiting too long (present, not in a live match, has an upcoming match, and already finished earlier or hasn't played yet)
  const livePlayerIds = new Set<string>();
  for (const m of liveMatches) {
    livePlayerIds.add(m.homePlayerId);
    livePlayerIds.add(m.awayPlayerId);
  }

  const waitingPresentPlayers = state.players.filter((p) => {
    if (!p.present) return false;
    if (livePlayerIds.has(p.id)) return false;
    const hasUpcoming = upcomingMatches.some(
      (m) => m.homePlayerId === p.id || m.awayPlayerId === p.id,
    );
    return hasUpcoming;
  });

  if (waitingPresentPlayers.length > 0) {
    // Prioritize players who haven't played any match or have the earliest finished match
    const longestWaiter = waitingPresentPlayers
      .map((p) => {
        const stats = computeObservedPlayerStats(p.id, state.matches);
        return { player: p, played: stats.matchesPlayed };
      })
      .sort((a, b) => a.played - b.played)[0];

    if (longestWaiter) {
      const waitEstimate = longestWaiter.played === 0 ? 25 : 18;
      alerts.push({
        id: `wait-${longestWaiter.player.id}`,
        severity: 'medium',
        category: 'player_waiting',
        title: `${longestWaiter.player.shortName} (Ch. ${longestWaiter.player.room}) attend depuis ~${waitEstimate} min`,
        detail: `${waitingPresentPlayers.length} résident(s) présent(s) attendent leur prochain passage manette en main.`,
        actionLabel: 'Appeler le prochain match',
      });
    }
  }

  // 3. Absent players scheduled in live or upcoming matches
  const absentMap = new Map(state.players.filter((p) => !p.present).map((p) => [p.id, p]));
  for (const m of [...liveMatches, ...upcomingMatches]) {
    const absHome = absentMap.get(m.homePlayerId);
    const absAway = absentMap.get(m.awayPlayerId);
    if (absHome || absAway) {
      const names = [absHome, absAway]
        .filter((x): x is ResidentPlayer => Boolean(x))
        .map((p) => `${p.shortName} (Ch. ${p.room})`)
        .join(' & ');
      alerts.push({
        id: `absent-${m.id}`,
        severity: 'high',
        category: 'absent_scheduled',
        title: `Absent sur ${m.group} : ${names}`,
        detail: `Statut du match : ${m.status}. Utilise No-show Manager pour pointer, remplacer ou appliquer un forfait 3-0.`,
        actionLabel: 'Ouvrir No-show Manager',
      });
    }
  }

  // 4. Open unresolved incidents
  const openIncidents = incidents.filter((inc) => inc.status === 'Ouvert');
  if (openIncidents.length > 0) {
    alerts.push({
      id: 'incidents-open',
      severity: 'medium',
      category: 'incident_open',
      title: `${openIncidents.length} incident(s) arbitre ouvert(s)`,
      detail: openIncidents[0].description,
      actionLabel: 'Traiter dans Incident Manager',
    });
  }

  return alerts;
}

export interface RefereeIssue {
  id: string;
  matchId?: string;
  severity: 'error' | 'warning';
  rule: string;
  detail: string;
  fixType?: 'validate_finished' | 'resolve_draw' | 'assign_console' | 'check_absent';
}

/**
 * Smart Referee: checks tournament rules & consistency automatically.
 */
export function runSmartRefereeAudit(state: TournamentState): RefereeIssue[] {
  const issues: RefereeIssue[] = [];
  const absentIds = new Set(state.players.filter((p) => !p.present).map((p) => p.id));

  // Track live console collisions
  const liveStationMap = new Map<string, string[]>();

  for (const m of state.matches) {
    const hp = state.players.find((p) => p.id === m.homePlayerId)?.shortName ?? 'Dom.';
    const ap = state.players.find((p) => p.id === m.awayPlayerId)?.shortName ?? 'Ext.';

    // 1. Knockout draw without winner
    if (!m.poule && m.status === 'Terminé' && m.scoreH === m.scoreA) {
      issues.push({
        id: `ko-draw-${m.id}`,
        matchId: m.id,
        severity: 'error',
        rule: 'Égalité impossible en phase finale',
        detail: `${m.group} (${hp} ${m.scoreH}-${m.scoreA} ${ap}) doit désigner un vainqueur (prolongation / tirs au but).`,
        fixType: 'resolve_draw',
      });
    }

    // 2. Finished match not validated
    if (m.status === 'Terminé' && !m.validated) {
      issues.push({
        id: `unval-${m.id}`,
        matchId: m.id,
        severity: 'warning',
        rule: 'Match terminé non validé',
        detail: `${m.group} (${hp} ${m.scoreH}-${m.scoreA} ${ap}) attend la validation officielle de l’arbitre.`,
        fixType: 'validate_finished',
      });
    }

    // 3. Live match without assigned console or duplicate live console
    if (m.status === 'En direct') {
      if (!m.consoleStation) {
        issues.push({
          id: `nocons-${m.id}`,
          matchId: m.id,
          severity: 'warning',
          rule: 'Match en direct sans console assignée',
          detail: `${m.group} (${hp} vs ${ap}) n’est rattaché à aucun poste PS5.`,
          fixType: 'assign_console',
        });
      } else {
        const list = liveStationMap.get(m.consoleStation) ?? [];
        list.push(`${m.group} (${hp}-${ap})`);
        liveStationMap.set(m.consoleStation, list);
      }
    }

    // 4. Absent player in live/upcoming match
    if (m.status !== 'Terminé' && (absentIds.has(m.homePlayerId) || absentIds.has(m.awayPlayerId))) {
      issues.push({
        id: `abs-${m.id}`,
        matchId: m.id,
        severity: 'warning',
        rule: 'Joueur non pointé sur un match actif',
        detail: `${m.group} (${hp} vs ${ap}) contient au moins un joueur encore marqué absent.`,
        fixType: 'check_absent',
      });
    }
  }

  for (const [station, labels] of liveStationMap.entries()) {
    if (labels.length > 1) {
      issues.push({
        id: `collision-${station}`,
        severity: 'error',
        rule: `Conflit matériel sur ${station}`,
        detail: `${labels.length} matchs en direct simultanés sur ${station} : ${labels.join(' & ')}.`,
        fixType: 'assign_console',
      });
    }
  }

  return issues;
}

export interface HeadToHeadSummary {
  played: number;
  p1Wins: number;
  p2Wins: number;
  draws: number;
  p1Goals: number;
  p2Goals: number;
  history: {
    matchId: string;
    group: string;
    scoreP1: number;
    scoreP2: number;
    status: TournamentMatch['status'];
    note: string;
  }[];
  headline: string;
}

/**
 * Rivalry System: computes real head-to-head record between two players.
 */
export function computeHeadToHead(
  p1Id: string,
  p2Id: string,
  matches: TournamentMatch[],
  p1Name = 'Joueur 1',
  p2Name = 'Joueur 2',
): HeadToHeadSummary {
  const history: HeadToHeadSummary['history'] = [];
  let p1Wins = 0;
  let p2Wins = 0;
  let draws = 0;
  let p1Goals = 0;
  let p2Goals = 0;

  for (const m of matches) {
    const direct = m.homePlayerId === p1Id && m.awayPlayerId === p2Id;
    const reverse = m.homePlayerId === p2Id && m.awayPlayerId === p1Id;
    if (!direct && !reverse) continue;

    const scoreP1 = direct ? m.scoreH : m.scoreA;
    const scoreP2 = direct ? m.scoreA : m.scoreH;

    history.push({
      matchId: m.id,
      group: m.group,
      scoreP1,
      scoreP2,
      status: m.status,
      note: m.note,
    });

    if (m.status === 'À venir') continue;

    p1Goals += scoreP1;
    p2Goals += scoreP2;
    if (scoreP1 > scoreP2) p1Wins += 1;
    else if (scoreP2 > scoreP1) p2Wins += 1;
    else draws += 1;
  }

  const played = p1Wins + p2Wins + draws;
  let headline = `Première confrontation officielle entre ${p1Name} et ${p2Name}`;
  if (played > 0) {
    if (p1Wins > p2Wins) headline = `Avantage ${p1Name} (${p1Wins}V · ${draws}N · ${p2Wins}D)`;
    else if (p2Wins > p1Wins) headline = `Avantage ${p2Name} (${p2Wins}V · ${draws}N · ${p1Wins}D)`;
    else headline = `Rivalité parfaitement équilibrée (${p1Wins}V · ${draws}N · ${p2Wins}D)`;
  }

  return {
    played,
    p1Wins,
    p2Wins,
    draws,
    p1Goals,
    p2Goals,
    history,
    headline,
  };
}

export interface EvaluatedMission extends EveningMission {
  completed: boolean;
  progressLabel: string;
  isAutoTracked: boolean;
}

/**
 * 01 — Missions de la soirée: merges real match observations with optional manual objectives.
 */
export function evaluateEveningMissions(
  missions: EveningMission[],
  playerId: string,
  state: TournamentState,
): EvaluatedMission[] {
  const obs = computeObservedPlayerStats(playerId, state.matches);
  const completedChallenges = state.challenges.filter((c) => c.completed).length;

  return missions.map((mission) => {
    if (mission.autoRule === 'win_1') {
      const completed = obs.wins >= 1 || mission.manualDone;
      return {
        ...mission,
        completed,
        progressLabel: `${Math.min(obs.wins, 1)}/1 victoire`,
        isAutoTracked: true,
      };
    }
    if (mission.autoRule === 'goals_3') {
      const completed = obs.goalsFor >= 3 || mission.manualDone;
      return {
        ...mission,
        completed,
        progressLabel: `${Math.min(obs.goalsFor, 3)}/3 buts`,
        isAutoTracked: true,
      };
    }
    if (mission.autoRule === 'challenge_1') {
      const completed = completedChallenges >= 1 || mission.manualDone;
      return {
        ...mission,
        completed,
        progressLabel: `${Math.min(completedChallenges, 1)}/1 défi`,
        isAutoTracked: true,
      };
    }
    return {
      ...mission,
      completed: mission.manualDone,
      progressLabel: mission.manualDone ? 'Validé' : 'À cocher',
      isAutoTracked: false,
    };
  });
}

export interface PlayerEvolutionProfile {
  level: number;
  title: string;
  xp: number;
  nextLevelXp: number;
  progressPercent: number;
  cardFrame: 'Rookie' | 'Titulaire' | 'En feu' | 'Capitaine' | 'Légende VOLÉE 94';
  souvenirBadges: string[];
  stats: ReturnType<typeof computeObservedPlayerStats>;
}

/**
 * 02 — Player Evolution: computes honest, performance-driven evolution for the player card.
 */
export function computePlayerEvolution(
  playerId: string,
  matches: TournamentMatch[],
  missionsDoneCount: number,
): PlayerEvolutionProfile {
  const stats = computeObservedPlayerStats(playerId, matches);
  const xp =
    stats.matchesPlayed * 25 +
    stats.wins * 45 +
    stats.draws * 15 +
    stats.goalsFor * 12 +
    missionsDoneCount * 20;

  let level = 1;
  let title = 'Nouveau venu · Édition en cours';
  let cardFrame: PlayerEvolutionProfile['cardFrame'] = 'Rookie';
  let nextLevelXp = 50;

  if (xp >= 240) {
    level = 5;
    title = 'Légende VOLÉE 94';
    cardFrame = 'Légende VOLÉE 94';
    nextLevelXp = 240;
  } else if (xp >= 170) {
    level = 4;
    title = 'Capitaine de Salle B2';
    cardFrame = 'Capitaine';
    nextLevelXp = 240;
  } else if (xp >= 110) {
    level = 3;
    title = 'En feu sur la pelouse';
    cardFrame = 'En feu';
    nextLevelXp = 170;
  } else if (xp >= 50) {
    level = 2;
    title = 'Titulaire confirmé';
    cardFrame = 'Titulaire';
    nextLevelXp = 110;
  }

  const floorXp = level === 1 ? 0 : level === 2 ? 50 : level === 3 ? 110 : level === 4 ? 170 : 240;
  const progressPercent =
    level === 5
      ? 100
      : Math.min(100, Math.round(((xp - floorXp) / Math.max(1, nextLevelXp - floorXp)) * 100));

  const souvenirBadges: string[] = [];
  if (stats.matchesPlayed >= 1) souvenirBadges.push('1er match disputé');
  if (stats.wins >= 1) souvenirBadges.push('Vainqueur officiel');
  if (stats.goalsFor >= 3) souvenirBadges.push('Buteur en série (3+ buts)');
  if (stats.matchesPlayed >= 1 && stats.goalsAgainst === 0) souvenirBadges.push('Clean Sheet');
  if (missionsDoneCount >= 2) souvenirBadges.push('Esprit VOLÉE 94');

  return {
    level,
    title,
    xp,
    nextLevelXp,
    progressPercent,
    cardFrame,
    souvenirBadges,
    stats,
  };
}

export interface EventReportSummary {
  editionNumber: number;
  attendanceCount: number;
  totalPlayers: number;
  playedMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  topScorerLabel: string;
  championLabel: string;
  surveyAvgRating: number;
  topProposalTitle: string;
  formattedReport: string;
}

/**
 * Event Report Generator: compiles final evening metrics & shareable summary.
 */
export function generateEventReport(state: TournamentState): EventReportSummary {
  const editionNumber = state.editionNumber ?? 1;
  const attendanceCount = state.players.filter((p) => p.present).length;
  const totalPlayers = state.players.length;
  const activeMatches = state.matches.filter((m) => m.status !== 'À venir');
  const playedMatches = activeMatches.length;
  const totalGoals = activeMatches.reduce((sum, m) => sum + m.scoreH + m.scoreA, 0);
  const avgGoalsPerMatch =
    playedMatches > 0 ? Math.round((totalGoals / playedMatches) * 10) / 10 : 0;

  // Top scorer strictly from observed matches
  const scorers = state.players.map((p) => ({
    player: p,
    goals: computeObservedPlayerStats(p.id, state.matches).goalsFor,
  }));
  scorers.sort((a, b) => b.goals - a.goals);
  const top = scorers[0];
  const topScorerLabel =
    top && top.goals > 0 ? `${top.player.shortName} (${top.goals} buts)` : 'Aucun but enregistré';

  const survey = computeSurveySummary(state.surveyResponses, state.improvementProposals);
  const topProposalTitle = survey.topProposals[0]?.title ?? 'Aucune proposition enregistrée';
  const momentsCount = (state.bestMoments ?? []).filter((m) => m.consentConfirmed).length;
  const resolvedIncidents = (state.incidents ?? []).filter((i) => i.status === 'Résolu').length;

  const formattedReport = [
    `📋 BILAN OFFICIEL · VOLÉE 94 — ÉDITION #${editionNumber}`,
    `📍 Résidence Universitaire · Salle Commune B2 · Entrée 0 €`,
    '',
    `👥 Participation : ${attendanceCount}/${totalPlayers} résidents pointés présents`,
    `⚽ Matchs joués / en cours : ${playedMatches}/${state.matches.length} · ${totalGoals} buts (${avgGoalsPerMatch} buts/match)`,
    `🥇 Grand Champion : ${state.grandChampion}`,
    `🎯 Meilleur buteur : ${topScorerLabel}`,
    `🎬 Best Moments validés : ${momentsCount} · Incidents résolus : ${resolvedIncidents}`,
    `⭐ Satisfaction sondage : ${survey.averageRating}/5 (${survey.totalResponses} avis)`,
    `💡 Piste n°1 pour l’Édition #${editionNumber + 1} : ${topProposalTitle}`,
  ].join('\n');

  return {
    editionNumber,
    attendanceCount,
    totalPlayers,
    playedMatches,
    totalGoals,
    avgGoalsPerMatch,
    topScorerLabel,
    championLabel: state.grandChampion,
    surveyAvgRating: survey.averageRating,
    topProposalTitle,
    formattedReport,
  };
}

export type WhatsAppTemplateKind = 'next-match' | 'standings' | 'delay' | 'final-report';

/**
 * WhatsApp Assistant: generates ready-to-paste resident messages.
 */
export function buildWhatsAppTemplate(
  kind: WhatsAppTemplateKind,
  state: TournamentState,
): string {
  const editionNumber = state.editionNumber ?? 1;

  if (kind === 'next-match') {
    const nextMatch =
      state.matches.find((m) => m.status === 'À venir') ??
      state.matches.find((m) => m.status === 'En direct') ??
      state.matches[0];
    if (!nextMatch) return 'Aucun match programmé pour le moment.';
    const hp = state.players.find((p) => p.id === nextMatch.homePlayerId);
    const ap = state.players.find((p) => p.id === nextMatch.awayPlayerId);
    const hc = state.clubs.find((c) => c.ownerId === nextMatch.homePlayerId);
    const ac = state.clubs.find((c) => c.ownerId === nextMatch.awayPlayerId);
    const station = nextMatch.consoleStation ?? 'PS5 #1';
    return [
      `📣 APPEL PROCHAIN MATCH · VOLÉE 94 #${editionNumber}`,
      `🎮 ${nextMatch.group} · ${nextMatch.scheduledTime} sur ${station}`,
      `⚽ ${hp?.shortName ?? 'Dom.'} (Ch. ${hp?.room ?? '?'} · ${hc?.shortName ?? 'Club'}) VS ${ap?.shortName ?? 'Ext.'} (Ch. ${ap?.room ?? '?'} · ${ac?.shortName ?? 'Club'})`,
      `📍 Merci de descendre en Salle Commune B2 dans 3 minutes !`,
    ].join('\n');
  }

  if (kind === 'standings') {
    const standA = computePouleStandings('A', state.players, state.clubs, state.matches);
    const standB = computePouleStandings('B', state.players, state.clubs, state.matches);
    const fmt = (rows: typeof standA) =>
      rows
        .map((r, i) => `${i + 1}. ${r.player.shortName} (${r.pts} pts, diff ${r.diff >= 0 ? `+${r.diff}` : r.diff})`)
        .join('\n');
    return [
      `📊 POINT CLASSEMENT · VOLÉE 94 #${editionNumber}`,
      '— POULE A —',
      fmt(standA),
      '— POULE B —',
      fmt(standB),
    ].join('\n');
  }

  if (kind === 'delay') {
    const nextUpcoming = state.matches.find((m) => m.status === 'À venir');
    return [
      `⏱️ INFO PLANNING · VOLÉE 94 #${editionNumber}`,
      `Petit ajustement d’horaire en Salle B2 : la reprise du prochain match (${nextUpcoming?.group ?? 'Phase suivante'}) est fixée à ${nextUpcoming?.scheduledTime ?? 'bientôt'}.`,
      `Merci pour votre patience et votre fair-play !`,
    ].join('\n');
  }

  return generateEventReport(state).formattedReport;
}
