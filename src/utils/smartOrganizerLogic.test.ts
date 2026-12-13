import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSmartSchedule,
  buildWhatsAppTemplate,
  computeHeadToHead,
  computePlayerEvolution,
  detectOrganizerAlerts,
  evaluateEveningMissions,
  generateEventReport,
  runSmartRefereeAudit,
  shiftTimeString,
} from './smartOrganizerLogic';
import type { ConsoleStation, EveningMission, TournamentState } from '../types/tournament';

function makeMockState(): TournamentState {
  const consoles: ConsoleStation[] = [
    { id: 'PS5 #1', label: 'PS5 #1 · TV Principale', status: 'En match', idleMinutes: 0 },
    { id: 'PS5 #2', label: 'PS5 #2 · Écran Latéral', status: 'Disponible', idleMinutes: 14 },
  ];
  const missions: EveningMission[] = [
    {
      id: 'mis-win',
      title: 'Première victoire',
      description: 'Remporter un match officiel ce soir',
      category: 'Match',
      rewardPts: 20,
      autoRule: 'win_1',
      manualDone: false,
    },
    {
      id: 'mis-goals',
      title: 'Chasseur de buts',
      description: 'Marquer 3 buts cumulés pendant la soirée',
      category: 'Match',
      rewardPts: 25,
      autoRule: 'goals_3',
      manualDone: false,
    },
    {
      id: 'mis-social',
      title: 'Rencontrer un nouveau résident',
      description: 'Échanger avec un voisin d’un autre bâtiment',
      category: 'Social',
      rewardPts: 15,
      manualDone: true,
    },
  ];

  return {
    editionNumber: 1,
    activePlayerId: 'p1',
    activeRole: 'organisateur',
    selectionMode: 'unique',
    clubsLocked: false,
    clubs: [
      { id: 'real', name: 'Real Madrid', shortName: 'Real', countryCode: 'ESP', league: 'LaLiga', stars: '5', att: 85, mid: 85, def: 83, ownerId: 'p1' },
      { id: 'city', name: 'Manchester City', shortName: 'City', countryCode: 'ENG', league: 'PL', stars: '5', att: 85, mid: 86, def: 83, ownerId: 'p2' },
      { id: 'psg', name: 'Paris SG', shortName: 'PSG', countryCode: 'FRA', league: 'L1', stars: '5', att: 84, mid: 83, def: 82, ownerId: 'p3' },
      { id: 'barca', name: 'FC Barcelone', shortName: 'Barça', countryCode: 'ESP', league: 'LaLiga', stars: '5', att: 84, mid: 84, def: 81, ownerId: 'p4' },
    ],
    players: [
      { id: 'p1', shortName: 'Alex', pseudo: 'Alex_204', room: '204', building: 'Bât B', present: true, poule: 'A', ovr: 87, pos: 'ATT', styleBadge: 'Contre', stats: { vit: 88, tir: 86, pas: 84, dri: 88, def: 74, phy: 82 } },
      { id: 'p2', shortName: 'Lucas', pseudo: 'Lucas_112', room: '112', building: 'Bât A', present: true, poule: 'B', ovr: 86, pos: 'MIL', styleBadge: 'Tiki', stats: { vit: 84, tir: 83, pas: 90, dri: 87, def: 78, phy: 80 } },
      { id: 'p3', shortName: 'Inès', pseudo: 'Inès_308', room: '308', building: 'Bât C', present: true, poule: 'A', ovr: 85, pos: 'DEF', styleBadge: 'Mur', stats: { vit: 82, tir: 76, pas: 84, dri: 81, def: 89, phy: 87 } },
      { id: 'p4', shortName: 'Sami', pseudo: 'Sami_209', room: '209', building: 'Bât B', present: false, poule: 'B', ovr: 83, pos: 'DEF', styleBadge: 'Press', stats: { vit: 81, tir: 75, pas: 82, dri: 79, def: 86, phy: 85 } },
    ],
    drawnCount: 4,
    separationEnabled: true,
    matches: [
      { id: 'm1', group: 'Poule A', poule: 'A', homePlayerId: 'p1', awayPlayerId: 'p3', scoreH: 3, scoreA: 1, status: 'Terminé', validated: false, note: 'Super but', scheduledTime: '20:45', h2h: '', consoleStation: 'PS5 #1' },
      { id: 'm2', group: 'Poule B', poule: 'B', homePlayerId: 'p2', awayPlayerId: 'p4', scoreH: 1, scoreA: 1, status: 'En direct', validated: false, note: '', scheduledTime: '21:00', h2h: '', consoleStation: 'PS5 #1' },
      { id: 'df1', group: 'Demi-finale 1', homePlayerId: 'p1', awayPlayerId: 'p2', scoreH: 2, scoreA: 2, status: 'Terminé', validated: true, note: '', scheduledTime: '21:30', h2h: '' },
      { id: 'fin', group: 'Finale', homePlayerId: 'p1', awayPlayerId: 'p3', scoreH: 0, scoreA: 0, status: 'À venir', validated: false, note: '', scheduledTime: '22:00', h2h: '' },
    ],
    activeRefMatchId: 'm1',
    refTimerSeconds: 360,
    phase: 'Poules',
    pouleAWinner: 'Alex',
    pouleBWinner: 'Lucas',
    grandChampion: 'Alex · Ch. 204',
    pointsWallet: 185,
    voucherEur: 0,
    matchProno: null,
    betCandidates: [],
    challenges: [{ id: 'c1', title: 'Clean Sheet', description: 'Zero', rewardPts: 15, completed: false }],
    vaultOpen: false,
    vaultClues: [],
    products: [],
    redemptions: [],
    tvAnnouncement: null,
    organizerChecklist: [],
    surveyResponses: [
      { id: 's1', author: 'Inès', role: 'Joueur', rating: 5, preferredFormat: '16 joueurs · 4 poules', preferredSlot: 'Vendredi 20h30', preferredHalfDuration: '5 min', comment: 'Top', createdAt: '22:00' },
    ],
    improvementProposals: [
      { id: 'pr1', author: 'Chloé', role: 'Joueur', category: 'Matériel & Consoles', title: 'Une 3e PS5 en réserve', details: 'Plus fluide', votes: 6, status: 'Retenu Éd. #2', createdAt: '22:05' },
    ],
    consoles,
    missions,
    rematches: [],
    bestMoments: [
      { id: 'bm1', title: 'Volée 88e', category: 'Meilleur but', playersInvolved: 'Alex vs Inès', description: 'Lucarne', consentConfirmed: true, createdAt: '21:02' },
    ],
    hallOfFame: [],
    incidents: [
      { id: 'inc1', matchId: 'm2', type: 'Déconnexion', description: 'Manette déchargée à la 62e', status: 'Ouvert', createdAt: '21:12' },
    ],
    timeline: [],
    activeWalkoutMatchId: null,
  };
}

test('shiftTimeString shifts HH:MM forward, backward, and across midnight cleanly', () => {
  assert.equal(shiftTimeString('21:45', 15), '22:00');
  assert.equal(shiftTimeString('23:55', 15), '00:10');
  assert.equal(shiftTimeString('00:05', -10), '23:55');
});

test('buildSmartSchedule spreads upcoming matches across active consoles and isolates Finale', () => {
  const consoles: ConsoleStation[] = [
    { id: 'PS5 #1', label: 'PS5 #1', status: 'Disponible', idleMinutes: 0 },
    { id: 'PS5 #2', label: 'PS5 #2', status: 'Disponible', idleMinutes: 0 },
    { id: 'PS5 #3', label: 'PS5 #3', status: 'Hors service', idleMinutes: 0 },
  ];
  const state = makeMockState();
  const upcoming = [
    { ...state.matches[0], id: 'u1', status: 'À venir' as const, homePlayerId: 'p1', awayPlayerId: 'p2', poule: 'A' as const },
    { ...state.matches[1], id: 'u2', status: 'À venir' as const, homePlayerId: 'p3', awayPlayerId: 'p4', poule: 'B' as const },
    { ...state.matches[3], id: 'fin', group: 'Finale' as const, status: 'À venir' as const },
  ];
  const plan = buildSmartSchedule(upcoming, consoles, '21:40', 15);
  assert.equal(plan.length, 3);
  assert.equal(plan[0].scheduledTime, '21:40');
  assert.equal(plan[0].consoleStation, 'PS5 #1');
  assert.equal(plan[1].scheduledTime, '21:40');
  assert.equal(plan[1].consoleStation, 'PS5 #2');
  assert.equal(plan[2].matchId, 'fin');
  assert.equal(plan[2].scheduledTime, '21:55');
  assert.equal(plan[2].consoleStation, 'PS5 #1');
});

test('detectOrganizerAlerts flags idle console, waiting player, absent scheduled player, and open incidents', () => {
  const alerts = detectOrganizerAlerts(makeMockState());
  const categories = new Set(alerts.map((a) => a.category));
  assert.equal(categories.has('console_idle'), true);
  assert.equal(categories.has('player_waiting'), true);
  assert.equal(categories.has('absent_scheduled'), true);
  assert.equal(categories.has('incident_open'), true);
});

test('runSmartRefereeAudit catches knockout draw, unvalidated finished match, and absent player', () => {
  const issues = runSmartRefereeAudit(makeMockState());
  assert.ok(issues.some((i) => i.fixType === 'resolve_draw' && i.matchId === 'df1'));
  assert.ok(issues.some((i) => i.fixType === 'validate_finished' && i.matchId === 'm1'));
  assert.ok(issues.some((i) => i.fixType === 'check_absent' && i.matchId === 'm2'));
});

test('computeHeadToHead aggregates rivalry wins, draws, goals, and ignores upcoming matches', () => {
  const state = makeMockState();
  const h2h = computeHeadToHead('p1', 'p3', state.matches, 'Alex', 'Inès');
  assert.equal(h2h.played, 1);
  assert.equal(h2h.p1Wins, 1);
  assert.equal(h2h.p2Wins, 0);
  assert.equal(h2h.p1Goals, 3);
  assert.equal(h2h.p2Goals, 1);
  assert.equal(h2h.history.length, 2); // includes upcoming Finale in history preview
});

test('evaluateEveningMissions auto-tracks real wins and goals alongside manual social missions', () => {
  const state = makeMockState();
  const evaluated = evaluateEveningMissions(state.missions!, 'p1', state);
  const winMis = evaluated.find((m) => m.id === 'mis-win');
  const goalsMis = evaluated.find((m) => m.id === 'mis-goals');
  const socialMis = evaluated.find((m) => m.id === 'mis-social');
  assert.equal(winMis?.completed, true);
  assert.equal(goalsMis?.completed, true); // 3 goals in m1 + 2 in df1 = 5
  assert.equal(socialMis?.completed, true);
});

test('computePlayerEvolution calculates level, XP, and honest souvenir badges from observed matches', () => {
  const state = makeMockState();
  const evo = computePlayerEvolution('p1', state.matches, 3);
  assert.ok(evo.level >= 3);
  assert.ok(evo.xp > 100);
  assert.ok(evo.souvenirBadges.includes('Vainqueur officiel'));
  assert.ok(evo.souvenirBadges.includes('Buteur en série (3+ buts)'));
});

test('generateEventReport and buildWhatsAppTemplate summarize live VOLÉE 94 edition accurately', () => {
  const state = makeMockState();
  const report = generateEventReport(state);
  assert.equal(report.attendanceCount, 3);
  assert.equal(report.playedMatches, 3);
  assert.equal(report.totalGoals, 10);
  assert.match(report.formattedReport, /VOLÉE 94 — ÉDITION #1/);
  assert.match(report.formattedReport, /Une 3e PS5 en réserve/);

  const callout = buildWhatsAppTemplate('next-match', state);
  assert.match(callout, /APPEL PROCHAIN MATCH/);
  assert.match(callout, /Finale/);
});
