import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTournamentSheetTabs,
  extractSpreadsheetId,
} from './googleSheetsService';
import type { TournamentState } from '../types/tournament';

describe('Google Sheets service pure utilities', () => {
  it('extractSpreadsheetId parses full Google Sheets URLs and raw IDs accurately', () => {
    assert.equal(
      extractSpreadsheetId(
        'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0',
      ),
      '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
    );
    assert.equal(
      extractSpreadsheetId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'),
      '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
    );
    assert.equal(extractSpreadsheetId('short'), null);
    assert.equal(extractSpreadsheetId(''), null);
  });

  it('buildTournamentSheetTabs produces 4 well-formed matrices matching tournament entities', () => {
    const mockState = {
      players: [
        {
          id: 'toi',
          shortName: 'Toi',
          pseudo: 'Alex_204',
          room: '204',
          building: 'Bâtiment B',
          present: true,
          poule: 'A',
          ovr: 87,
          pos: 'ATT',
          styleBadge: 'Roi du contre',
          stats: { vit: 89, tir: 86, pas: 84, dri: 88, def: 74, phy: 82 },
        },
      ],
      clubs: [
        {
          id: 'real',
          name: 'Real Madrid',
          shortName: 'Real',
          countryCode: 'ESP',
          league: 'LaLiga · ESP',
          stars: '5',
          att: 85,
          mid: 85,
          def: 83,
          ownerId: 'toi',
        },
      ],
      matches: [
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
          note: 'But 88e',
          scheduledTime: '20:45',
          h2h: '',
        },
      ],
      surveyResponses: [
        {
          id: 'sr1',
          author: 'Alex_204',
          role: 'Joueur',
          rating: 5,
          preferredFormat: '16 joueurs · 4 poules',
          preferredSlot: 'Vendredi 20h30',
          preferredHalfDuration: '5 min',
          comment: 'Top ambiance',
          createdAt: 'Ce soir',
        },
      ],
    } as unknown as TournamentState;

    const standingsA = [
      {
        player: mockState.players[0],
        club: mockState.clubs[0],
        mj: 1,
        diff: 1,
        pts: 3,
      },
    ];

    const tabs = buildTournamentSheetTabs(mockState, standingsA, []);
    assert.equal(tabs.length, 4);
    assert.deepEqual(
      tabs.map((t) => t.title),
      ['Joueurs', 'Classements', 'Matchs', 'Sondage'],
    );
    assert.equal(tabs[0].rows.length, 2);
    assert.equal(tabs[0].rows[1][0], 'Alex_204');
    assert.equal(tabs[1].rows[1][7], 3);
    assert.equal(tabs[2].rows[1][4], 2);
  });
});
