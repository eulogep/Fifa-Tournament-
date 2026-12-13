import type {
  Club,
  ImprovementProposal,
  ResidentPlayer,
  SurveyResponse,
  TournamentMatch,
  TournamentState,
} from '../types/tournament';

export interface PouleStanding {
  player: ResidentPlayer;
  club: Club | undefined;
  mj: number;
  wins: number;
  draws: number;
  losses: number;
  gf: number;
  ga: number;
  diff: number;
  pts: number;
}

export function computePouleStandings(
  poule: 'A' | 'B',
  players: ResidentPlayer[],
  clubs: Club[],
  matches: TournamentMatch[],
): PouleStanding[] {
  const rows: PouleStanding[] = players
    .filter((p) => p.poule === poule)
    .map((p) => ({
      player: p,
      club: clubs.find((c) => c.ownerId === p.id),
      mj: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      gf: 0,
      ga: 0,
      diff: 0,
      pts: 0,
    }));

  const rowMap = new Map(rows.map((r) => [r.player.id, r]));

  for (const m of matches) {
    if (m.poule !== poule) continue;
    if (m.status === 'À venir') continue;
    const home = rowMap.get(m.homePlayerId);
    const away = rowMap.get(m.awayPlayerId);
    if (!home || !away) continue;

    home.mj += 1;
    away.mj += 1;
    home.gf += m.scoreH;
    home.ga += m.scoreA;
    away.gf += m.scoreA;
    away.ga += m.scoreH;
    home.diff = home.gf - home.ga;
    away.diff = away.gf - away.ga;

    if (m.scoreH > m.scoreA) {
      home.wins += 1;
      home.pts += 3;
      away.losses += 1;
    } else if (m.scoreH < m.scoreA) {
      away.wins += 1;
      away.pts += 3;
      home.losses += 1;
    } else {
      home.draws += 1;
      away.draws += 1;
      home.pts += 1;
      away.pts += 1;
    }
  }

  return rows.sort((a, b) => b.pts - a.pts || b.diff - a.diff || b.gf - a.gf);
}

export interface AutoWinnersSummary {
  pouleAFirst: PouleStanding | null;
  pouleASecond: PouleStanding | null;
  pouleBFirst: PouleStanding | null;
  pouleBSecond: PouleStanding | null;
  pouleAWinnerLabel: string;
  pouleBWinnerLabel: string;
  recommendedChampionLabel: string;
  semiFinal1Pair: [string, string] | null;
  semiFinal2Pair: [string, string] | null;
}

export function formatWinnerLabel(standing: PouleStanding | null): string {
  if (!standing) return 'À déterminer';
  const clubShort = standing.club?.shortName ?? 'Club libre';
  return `${standing.player.shortName} · Ch. ${standing.player.room} (${clubShort})`;
}

export function computeAutoWinners(
  players: ResidentPlayer[],
  clubs: Club[],
  matches: TournamentMatch[],
): AutoWinnersSummary {
  const standA = computePouleStandings('A', players, clubs, matches);
  const standB = computePouleStandings('B', players, clubs, matches);

  const pouleAFirst = standA[0] ?? null;
  const pouleASecond = standA[1] ?? null;
  const pouleBFirst = standB[0] ?? null;
  const pouleBSecond = standB[1] ?? null;

  // Check if a Finale match exists and has a clear winner
  const finale = matches.find((m) => m.group === 'Finale' && m.status !== 'À venir' && m.scoreH !== m.scoreA);
  let recommendedChampionLabel = pouleAFirst
    ? `${pouleAFirst.player.shortName} · Ch. ${pouleAFirst.player.room}`
    : 'À déterminer';

  if (finale) {
    const winId = finale.scoreH > finale.scoreA ? finale.homePlayerId : finale.awayPlayerId;
    const winnerPlayer = players.find((p) => p.id === winId);
    if (winnerPlayer) {
      recommendedChampionLabel = `${winnerPlayer.shortName} · Ch. ${winnerPlayer.room}`;
    }
  } else if (pouleAFirst && pouleBFirst) {
    const overallTop =
      pouleBFirst.pts > pouleAFirst.pts ||
      (pouleBFirst.pts === pouleAFirst.pts && pouleBFirst.diff > pouleAFirst.diff)
        ? pouleBFirst
        : pouleAFirst;
    recommendedChampionLabel = `${overallTop.player.shortName} · Ch. ${overallTop.player.room}`;
  }

  return {
    pouleAFirst,
    pouleASecond,
    pouleBFirst,
    pouleBSecond,
    pouleAWinnerLabel: formatWinnerLabel(pouleAFirst),
    pouleBWinnerLabel: formatWinnerLabel(pouleBFirst),
    recommendedChampionLabel,
    semiFinal1Pair:
      pouleAFirst && pouleBSecond ? [pouleAFirst.player.id, pouleBSecond.player.id] : null,
    semiFinal2Pair:
      pouleBFirst && pouleASecond ? [pouleBFirst.player.id, pouleASecond.player.id] : null,
  };
}

export interface PollOptionStat {
  label: string;
  count: number;
  percent: number;
}

export interface SurveySummary {
  totalResponses: number;
  averageRating: number;
  formatStats: PollOptionStat[];
  slotStats: PollOptionStat[];
  durationStats: PollOptionStat[];
  topProposals: ImprovementProposal[];
}

function tallyOptions<T extends string>(items: T[], candidates: readonly T[]): PollOptionStat[] {
  const total = items.length;
  return candidates.map((label) => {
    const count = items.filter((item) => item === label).length;
    const percent = total > 0 ? Math.round((count / total) * 100) : 0;
    return { label, count, percent };
  });
}

export const FORMAT_OPTIONS: readonly SurveyResponse['preferredFormat'][] = [
  '8 joueurs · 2 poules',
  '16 joueurs · 4 poules',
  'Tournoi 2v2 en duo',
  'Championnat semaine',
];

export const SLOT_OPTIONS: readonly SurveyResponse['preferredSlot'][] = [
  'Vendredi 20h30',
  'Samedi après-midi',
  'Jeudi soir BDE',
  'Dimanche 17h',
];

export const DURATION_OPTIONS: readonly SurveyResponse['preferredHalfDuration'][] = [
  '4 min',
  '5 min',
  '6 min',
];

export function computeSurveySummary(
  responses: SurveyResponse[],
  proposals: ImprovementProposal[],
): SurveySummary {
  const totalResponses = responses.length;
  const averageRating =
    totalResponses > 0
      ? Math.round((responses.reduce((sum, r) => sum + r.rating, 0) / totalResponses) * 10) / 10
      : 0;

  const formatStats = tallyOptions(
    responses.map((r) => r.preferredFormat),
    FORMAT_OPTIONS,
  );
  const slotStats = tallyOptions(
    responses.map((r) => r.preferredSlot),
    SLOT_OPTIONS,
  );
  const durationStats = tallyOptions(
    responses.map((r) => r.preferredHalfDuration),
    DURATION_OPTIONS,
  );

  const topProposals = [...proposals].sort((a, b) => b.votes - a.votes);

  return {
    totalResponses,
    averageRating,
    formatStats,
    slotStats,
    durationStats,
    topProposals,
  };
}

export interface IntegrityAuditResult {
  passed: boolean;
  checks: {
    id: string;
    label: string;
    ok: boolean;
    detail: string;
  }[];
}

export function auditTournamentIntegrity(state: TournamentState): IntegrityAuditResult {
  const playersCountOk = state.players.length === 8;
  const pouleACount = state.players.filter((p) => p.poule === 'A').length;
  const pouleBCount = state.players.filter((p) => p.poule === 'B').length;
  const poulesBalanced = pouleACount === 4 && pouleBCount === 4;

  const ownedClubIds = state.clubs.filter((c) => c.ownerId !== null).map((c) => c.ownerId);
  const uniqueOwners = new Set(ownedClubIds);
  const noDuplicateClubs = ownedClubIds.length === uniqueOwners.size;

  const nonNegativeScores = state.matches.every((m) => m.scoreH >= 0 && m.scoreA >= 0);
  const voucherCapped = state.voucherEur <= 5 && state.voucherEur >= 0;

  const checks = [
    {
      id: 'roster',
      label: 'Effectif officiel 8 résidents',
      ok: playersCountOk,
      detail: `${state.players.length}/8 inscrits`,
    },
    {
      id: 'poules',
      label: 'Équilibre des poules (4 / 4)',
      ok: poulesBalanced,
      detail: `Poule A : ${pouleACount} · Poule B : ${pouleBCount}`,
    },
    {
      id: 'clubs',
      label: 'Attribution unique des clubs',
      ok: noDuplicateClubs,
      detail: noDuplicateClubs ? `${ownedClubIds.length} clubs attribués sans doublon` : 'Doublon détecté',
    },
    {
      id: 'scores',
      label: 'Cohérence des scores enregistrés',
      ok: nonNegativeScores,
      detail: `${state.matches.filter((m) => m.validated).length}/${state.matches.length} matchs validés`,
    },
    {
      id: 'zero-euro',
      label: 'Mode 0 € strict & plafond BDE ≤ 5 €',
      ok: voucherCapped,
      detail: `Bon actif : ${state.voucherEur.toFixed(2).replace('.', ',')} € / 5,00 € max`,
    },
  ];

  return {
    passed: checks.every((c) => c.ok),
    checks,
  };
}

export function buildWhatsAppTournamentRecap(state: TournamentState): string {
  const standA = computePouleStandings('A', state.players, state.clubs, state.matches);
  const standB = computePouleStandings('B', state.players, state.clubs, state.matches);

  const matchLines = state.matches.map((m) => {
    const hp = state.players.find((p) => p.id === m.homePlayerId)?.shortName ?? 'Dom.';
    const ap = state.players.find((p) => p.id === m.awayPlayerId)?.shortName ?? 'Ext.';
    const noteSuffix = m.note ? ` [${m.note}]` : '';
    const validBadge = m.validated ? ' ✓' : '';
    return `• ${m.group} : ${hp} ${m.scoreH}-${m.scoreA} ${ap} (${m.status}${validBadge})${noteSuffix}`;
  });

  const topA = standA[0] ? `${standA[0].player.shortName} (${standA[0].pts} pts)` : '—';
  const topB = standB[0] ? `${standB[0].player.shortName} (${standB[0].pts} pts)` : '—';

  return [
    `🏆 RESIDENCE CUP · ÉDITION #1 (Phase : ${state.phase})`,
    `📍 Salon Commun Salle B2 · Entrée 0 €`,
    '',
    '📊 SCORES & ANNOTATIONS :',
    ...matchLines,
    '',
    '🥇 TABLEAU DES GAGNANTS :',
    `• Poule A : ${state.pouleAWinner} (Leader calculé : ${topA})`,
    `• Poule B : ${state.pouleBWinner} (Leader calculé : ${topB})`,
    `• Grand Champion : ${state.grandChampion}`,
    '',
    '💬 Donne ton avis & tes idées pour l’Édition #2 dans l’onglet Sondage !',
  ].join('\n');
}
