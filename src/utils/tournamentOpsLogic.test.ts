import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditTournamentIntegrity,
  buildWhatsAppTournamentRecap,
  computeAutoWinners,
  computePouleStandings,
  computeSurveySummary,
} from './tournamentOpsLogic';
import type { Club, ImprovementProposal, ResidentPlayer, SurveyResponse, TournamentMatch, TournamentState } from '../types/tournament';

const SAMPLE_PLAYERS: ResidentPlayer[] = [
  { id: 'p1', shortName: 'Alex', pseudo: 'Alex_204', room: '204', building: 'B', present: true, poule: 'A', ovr: 87, pos: 'ATT', styleBadge: 'Contre', stats: { vit: 85, tir: 85, pas: 80, dri: 85, def: 70, phy: 80 } },
  { id: 'p2', shortName: 'Inès', pseudo: 'Inès_308', room: '308', building: 'C', present: true, poule: 'A', ovr: 85, pos: 'DEF', styleBadge: 'Muraille', stats: { vit: 80, tir: 75, pas: 82, dri: 79, def: 88, phy: 86 } },
  { id: 'p3', shortName: 'Chloé', pseudo: 'Chloé_104', room: '104', building: 'A', present: true, poule: 'A', ovr: 84, pos: 'MIL', styleBadge: 'Métronome', stats: { vit: 82, tir: 80, pas: 87, dri: 84, def: 75, phy: 76 } },
  { id: 'p4', shortName: 'Sami', pseudo: 'Sami_209', room: '209', building: 'B', present: true, poule: 'A', ovr: 83, pos: 'DEF', styleBadge: 'Pressing', stats: { vit: 80, tir: 74, pas: 81, dri: 78, def: 85, phy: 84 } },
  { id: 'p5', shortName: 'Lucas', pseudo: 'Lucas_112', room: '112', building: 'A', present: true, poule: 'B', ovr: 86, pos: 'MIL', styleBadge: 'Tiki-taka', stats: { vit: 84, tir: 83, pas: 89, dri: 86, def: 77, phy: 79 } },
  { id: 'p6', shortName: 'Mehdi', pseudo: 'Mehdi_215', room: '215', building: 'B', present: true, poule: 'B', ovr: 85, pos: 'ATT', styleBadge: 'Renard', stats: { vit: 86, tir: 88, pas: 79, dri: 84, def: 68, phy: 78 } },
  { id: 'p7', shortName: 'Yanis', pseudo: 'Yanis_319', room: '319', building: 'C', present: true, poule: 'B', ovr: 84, pos: 'ATT', styleBadge: 'Frappe', stats: { vit: 84, tir: 86, pas: 78, dri: 81, def: 70, phy: 85 } },
  { id: 'p8', shortName: 'Léa', pseudo: 'Léa_118', room: '118', building: 'A', present: true, poule: 'B', ovr: 83, pos: 'MIL', styleBadge: 'Dribbles', stats: { vit: 85, tir: 79, pas: 83, dri: 88, def: 71, phy: 73 } },
];

const SAMPLE_CLUBS: Club[] = [
  { id: 'real', name: 'Real Madrid', shortName: 'Real', countryCode: 'ESP', league: 'LaLiga', stars: '5', att: 85, mid: 85, def: 83, ownerId: 'p1' },
  { id: 'psg', name: 'PSG', shortName: 'PSG', countryCode: 'FRA', league: 'Ligue 1', stars: '5', att: 84, mid: 83, def: 82, ownerId: 'p2' },
  { id: 'city', name: 'Man. City', shortName: 'City', countryCode: 'ENG', league: 'PL', stars: '5', att: 85, mid: 86, def: 83, ownerId: 'p5' },
  { id: 'barca', name: 'FC Barcelone', shortName: 'Barça', countryCode: 'ESP', league: 'LaLiga', stars: '5', att: 84, mid: 84, def: 81, ownerId: 'p6' },
];

const SAMPLE_MATCHES: TournamentMatch[] = [
  { id: 'm1', group: 'Poule A', poule: 'A', homePlayerId: 'p1', awayPlayerId: 'p2', scoreH: 3, scoreA: 1, status: 'Terminé', validated: true, note: 'Prolongations', scheduledTime: '20:45', h2h: '' },
  { id: 'm2', group: 'Poule A', poule: 'A', homePlayerId: 'p3', awayPlayerId: 'p4', scoreH: 1, scoreA: 1, status: 'Terminé', validated: true, note: '', scheduledTime: '21:00', h2h: '' },
  { id: 'm3', group: 'Poule B', poule: 'B', homePlayerId: 'p5', awayPlayerId: 'p6', scoreH: 4, scoreA: 0, status: 'Terminé', validated: true, note: 'Clean sheet', scheduledTime: '21:05', h2h: '' },
  { id: 'm4', group: 'Poule B', poule: 'B', homePlayerId: 'p7', awayPlayerId: 'p8', scoreH: 2, scoreA: 1, status: 'Terminé', validated: false, note: '', scheduledTime: '21:20', h2h: '' },
  { id: 'fin', group: 'Finale', homePlayerId: 'p1', awayPlayerId: 'p5', scoreH: 2, scoreA: 3, status: 'Terminé', validated: true, note: 'But 90e', scheduledTime: '22:15', h2h: '' },
];

test('computePouleStandings ranks players accurately by points and goal difference', () => {
  const standA = computePouleStandings('A', SAMPLE_PLAYERS, SAMPLE_CLUBS, SAMPLE_MATCHES);
  assert.equal(standA[0].player.id, 'p1');
  assert.equal(standA[0].pts, 3);
  assert.equal(standA[0].diff, 2);
  assert.equal(standA[1].pts, 1);
});

test('computeAutoWinners uses Finale winner as recommended champion and builds crossed semi-finals', () => {
  const summary = computeAutoWinners(SAMPLE_PLAYERS, SAMPLE_CLUBS, SAMPLE_MATCHES);
  assert.equal(summary.pouleAFirst?.player.id, 'p1');
  assert.equal(summary.pouleBFirst?.player.id, 'p5');
  assert.equal(summary.recommendedChampionLabel, 'Lucas · Ch. 112');
  assert.deepEqual(summary.semiFinal1Pair, ['p1', 'p7']);
  assert.deepEqual(summary.semiFinal2Pair, ['p5', 'p3']);
});

test('computeSurveySummary computes exact average rating, percentages, and sorts proposals by votes', () => {
  const responses: SurveyResponse[] = [
    { id: 'r1', author: 'Alex', role: 'Joueur', rating: 5, preferredFormat: '16 joueurs · 4 poules', preferredSlot: 'Vendredi 20h30', preferredHalfDuration: '5 min', comment: 'Top', createdAt: '2026-12-13' },
    { id: 'r2', author: 'Inès', role: 'Joueur', rating: 4, preferredFormat: '16 joueurs · 4 poules', preferredSlot: 'Samedi après-midi', preferredHalfDuration: '6 min', comment: 'Bien', createdAt: '2026-12-13' },
  ];
  const proposals: ImprovementProposal[] = [
    { id: 'pr1', author: 'Alex', role: 'Joueur', category: 'Matériel & Consoles', title: '2e PS5', details: 'Réduire attente', votes: 3, status: 'À étudier', createdAt: '2026-12-13' },
    { id: 'pr2', author: 'Inès', role: 'Joueur', category: 'Ambiance & TV', title: 'Commentateur micro', details: 'Pour la finale', votes: 9, status: 'Retenu Éd. #2', createdAt: '2026-12-13' },
  ];

  const summary = computeSurveySummary(responses, proposals);
  assert.equal(summary.totalResponses, 2);
  assert.equal(summary.averageRating, 4.5);
  const format16 = summary.formatStats.find((f) => f.label === '16 joueurs · 4 poules');
  assert.equal(format16?.percent, 100);
  assert.equal(summary.topProposals[0].id, 'pr2');
});

test('auditTournamentIntegrity validates healthy 8-player state and flags imbalances', () => {
  const baseState = {
    players: SAMPLE_PLAYERS,
    clubs: SAMPLE_CLUBS,
    matches: SAMPLE_MATCHES,
    voucherEur: 2.5,
  } as TournamentState;

  const healthy = auditTournamentIntegrity(baseState);
  assert.equal(healthy.passed, true);

  const unbalanced = auditTournamentIntegrity({ ...baseState, voucherEur: 9 });
  assert.equal(unbalanced.passed, false);
});

test('buildWhatsAppTournamentRecap includes annotations, scores, and champion', () => {
  const recap = buildWhatsAppTournamentRecap({
    phase: 'Finale',
    players: SAMPLE_PLAYERS,
    clubs: SAMPLE_CLUBS,
    matches: SAMPLE_MATCHES,
    pouleAWinner: 'Alex · Ch. 204 (Real)',
    pouleBWinner: 'Lucas · Ch. 112 (City)',
    grandChampion: 'Lucas · Ch. 112',
  } as TournamentState);

  assert.match(recap, /\[Prolongations\]/);
  assert.match(recap, /Lucas · Ch\. 112/);
  assert.match(recap, /Sondage/);
});
