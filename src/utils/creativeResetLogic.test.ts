import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeObservedPlayerStats,
  filterReferences,
  summarizeValidationHypotheses,
} from './creativeResetLogic';
import type { TournamentMatch } from '../types/tournament';

const SAMPLE_MATCHES: TournamentMatch[] = [
  {
    id: 'm1',
    group: 'Poule A',
    poule: 'A',
    homePlayerId: 'toi',
    awayPlayerId: 'ines',
    scoreH: 2,
    scoreA: 1,
    status: 'Terminé',
    validated: true,
    note: '',
    scheduledTime: '20:45',
    h2h: '',
  },
  {
    id: 'm2',
    group: 'Poule A',
    poule: 'A',
    homePlayerId: 'toi',
    awayPlayerId: 'sami',
    scoreH: 0,
    scoreA: 0,
    status: 'À venir',
    validated: false,
    note: '',
    scheduledTime: '21:30',
    h2h: '',
  },
  {
    id: 'm3',
    group: 'Poule B',
    poule: 'B',
    homePlayerId: 'lucas',
    awayPlayerId: 'mehdi',
    scoreH: 3,
    scoreA: 1,
    status: 'Terminé',
    validated: true,
    note: '',
    scheduledTime: '21:05',
    h2h: '',
  },
];

test('computeObservedPlayerStats ignores upcoming matches and computes exact observed numbers', () => {
  const stats = computeObservedPlayerStats('toi', SAMPLE_MATCHES);
  assert.equal(stats.matchesPlayed, 1);
  assert.equal(stats.wins, 1);
  assert.equal(stats.draws, 0);
  assert.equal(stats.losses, 0);
  assert.equal(stats.goalsFor, 2);
  assert.equal(stats.goalsAgainst, 1);
  assert.equal(stats.goalDiff, 1);
  assert.equal(stats.points, 3);
  assert.equal(stats.hasPlayed, true);
  assert.equal(stats.evolutionTier, 'En forme');
});

test('computeObservedPlayerStats returns zeroed unplayed state without fabricating stats', () => {
  const stats = computeObservedPlayerStats('sami', SAMPLE_MATCHES);
  assert.equal(stats.matchesPlayed, 0);
  assert.equal(stats.hasPlayed, false);
  assert.equal(stats.points, 0);
  assert.equal(stats.evolutionTier, 'En attente de match');
});

test('computeObservedPlayerStats upgrades evolution tier for dominant observed form', () => {
  const stats = computeObservedPlayerStats('lucas', SAMPLE_MATCHES);
  assert.equal(stats.goalDiff, 2);
  assert.equal(stats.evolutionTier, 'Homme du tournoi');
});

test('filterReferences filters by category and search query', () => {
  const refs = [
    { id: '1', studio: 'BUCK', project: 'EA Sports FC 24', category: 'Jeu & Motion', summary: 'Système triangulaire' },
    { id: '2', studio: 'Summa', project: 'Kings League', category: 'Ligues Nouvelles', summary: 'Identité streamer football' },
  ];
  assert.equal(filterReferences(refs, 'Tous', '').length, 2);
  assert.equal(filterReferences(refs, 'Ligues Nouvelles', '').length, 1);
  assert.equal(filterReferences(refs, 'Tous', 'buck')[0].id, '1');
  assert.equal(filterReferences(refs, 'Jeu & Motion', 'kings').length, 0);
});

test('summarizeValidationHypotheses keeps field verification explicitly false', () => {
  const summary = summarizeValidationHypotheses([
    {
      id: 'c1',
      label: 'Reconnaissance football gaming',
      hypothesisTunnel: 4.7,
      hypothesisCage: 4.8,
      hypothesisClubHouse: 4.5,
      baselineLegacy: 2.1,
    },
    {
      id: 'c2',
      label: 'Envie de participer',
      hypothesisTunnel: 4.5,
      hypothesisCage: 4.6,
      hypothesisClubHouse: 4.7,
      baselineLegacy: 2.3,
    },
  ]);
  assert.equal(summary.isFieldVerified, false);
  assert.equal(summary.averageTunnel, 4.6);
  assert.equal(summary.averageLegacy, 2.2);
});
