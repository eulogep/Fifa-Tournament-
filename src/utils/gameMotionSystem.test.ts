import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildIvryPassCode,
  getNextStage,
  getPrevStage,
  matchOpponentForClub,
  validateRegistrationInput,
} from './gameMotionSystem';
import type { Club, ResidentPlayer } from '../types/tournament';

const PLAYERS: ResidentPlayer[] = [
  { id: 'toi', shortName: 'Alex', pseudo: 'Alex_204', room: '204', building: 'Bât. B', present: true, poule: 'A', ovr: 87, pos: 'ATT', styleBadge: 'Contre', stats: { vit: 88, tir: 86, pas: 84, dri: 88, def: 74, phy: 82 } },
  { id: 'ines', shortName: 'Inès', pseudo: 'Inès_308', room: '308', building: 'Bât. C', present: true, poule: 'A', ovr: 85, pos: 'DEF', styleBadge: 'Muraille', stats: { vit: 82, tir: 76, pas: 84, dri: 81, def: 89, phy: 87 } },
  { id: 'lucas', shortName: 'Lucas', pseudo: 'Lucas_112', room: '112', building: 'Bât. A', present: true, poule: 'B', ovr: 86, pos: 'MIL', styleBadge: 'Tiki-taka', stats: { vit: 84, tir: 83, pas: 90, dri: 87, def: 78, phy: 80 } },
];

const CLUBS: Club[] = [
  { id: 'real', name: 'Real Madrid', shortName: 'Real', countryCode: 'ESP', league: 'LaLiga', stars: '5', att: 85, mid: 85, def: 83, ownerId: 'toi' },
  { id: 'psg', name: 'PSG', shortName: 'PSG', countryCode: 'FRA', league: 'Ligue 1', stars: '5', att: 84, mid: 83, def: 82, ownerId: 'ines' },
  { id: 'city', name: 'Man. City', shortName: 'City', countryCode: 'ENG', league: 'Premier League', stars: '5', att: 85, mid: 86, def: 83, ownerId: 'lucas' },
];

test('6-stage prototype state machine advances and skips cinematic-cut on back navigation', () => {
  assert.equal(getNextStage('entry'), 'register');
  assert.equal(getNextStage('team-select'), 'cinematic-cut');
  assert.equal(getNextStage('cinematic-cut'), 'opponent-reveal');
  assert.equal(getPrevStage('opponent-reveal'), 'team-select');
  assert.equal(getPrevStage('entry'), 'entry');
});

test('validateRegistrationInput rejects blank/invalid inputs and accepts valid student room', () => {
  const invalid = validateRegistrationInput({ pseudo: 'A', room: '' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.pseudo);
  assert.ok(invalid.errors.room);

  const valid = validateRegistrationInput({ pseudo: 'Yanis_94', room: '204' });
  assert.equal(valid.valid, true);
  assert.equal(Object.keys(valid.errors).length, 0);
});

test('buildIvryPassCode generates clean standardized Ivry-94 pass code', () => {
  assert.equal(buildIvryPassCode('204', 'A'), 'IVRY94-A-204');
  assert.equal(buildIvryPassCode(' b-12 ', 'B'), 'IVRY94-B-B12');
});

test('matchOpponentForClub never matches player against themselves or same club', () => {
  const match = matchOpponentForClub('toi', 'psg', PLAYERS, CLUBS);
  assert.notEqual(match.player.id, 'toi');
  assert.notEqual(match.club.id, 'psg');
  assert.equal(typeof match.attDelta, 'number');
});
