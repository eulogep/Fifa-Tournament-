import type { TournamentState } from '../types/tournament';
import type { StandingRow } from '../context/TournamentContext';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  tabs: { sheetId: number; title: string }[];
}

export interface TournamentSheetTabPayload {
  title: string;
  rows: (string | number)[][];
}

/**
 * Extracts a Google Sheets spreadsheet ID from either a full docs.google.com URL
 * or a raw spreadsheet ID string.
 */
export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];

  if (/^[a-zA-Z0-9-_]{15,128}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/**
 * Builds structured multi-tab spreadsheet matrices from the live Residence Cup state.
 */
export function buildTournamentSheetTabs(
  state: TournamentState,
  standingsA: StandingRow[],
  standingsB: StandingRow[],
): TournamentSheetTabPayload[] {
  const playersRows: (string | number)[][] = [
    ['Pseudo', 'Prénom', 'Chambre', 'Bâtiment', 'Poule', 'Présent', 'Club FIFA', 'Poste', 'Style'],
    ...state.players.map((p) => {
      const club = state.clubs.find((c) => c.ownerId === p.id);
      return [
        p.pseudo,
        p.shortName,
        p.room,
        p.building,
        `Poule ${p.poule}`,
        p.present ? 'Oui' : 'Non',
        club?.name ?? 'Non attribué',
        p.pos,
        p.styleBadge,
      ];
    }),
  ];

  const standingsRows: (string | number)[][] = [
    ['Poule', 'Rang', 'Pseudo', 'Chambre', 'Club', 'MJ', 'Diff', 'Points'],
    ...standingsA.map((row, i) => [
      'Poule A',
      i + 1,
      row.player.pseudo,
      row.player.room,
      row.club?.name ?? 'Libre',
      row.mj,
      row.diff,
      row.pts,
    ]),
    ...standingsB.map((row, i) => [
      'Poule B',
      i + 1,
      row.player.pseudo,
      row.player.room,
      row.club?.name ?? 'Libre',
      row.mj,
      row.diff,
      row.pts,
    ]),
  ];

  const matchesRows: (string | number)[][] = [
    [
      'Groupe',
      'Horaire',
      'Console',
      'Domicile',
      'Score H',
      'Score A',
      'Extérieur',
      'Statut',
      'Validé',
      'Annotation',
    ],
    ...state.matches.map((m) => {
      const home = state.players.find((p) => p.id === m.homePlayerId)?.pseudo ?? m.homePlayerId;
      const away = state.players.find((p) => p.id === m.awayPlayerId)?.pseudo ?? m.awayPlayerId;
      return [
        m.group,
        m.scheduledTime,
        m.consoleStation ?? 'PS5 #1',
        home,
        m.scoreH,
        m.scoreA,
        away,
        m.status,
        m.validated ? 'Oui' : 'Non',
        m.note,
      ];
    }),
  ];

  const surveyRows: (string | number)[][] = [
    ['Auteur', 'Rôle', 'Note /5', 'Format souhaité', 'Créneau', 'Durée', 'Commentaire'],
    ...state.surveyResponses.map((r) => [
      r.author,
      r.role,
      r.rating,
      r.preferredFormat,
      r.preferredSlot,
      r.preferredHalfDuration,
      r.comment,
    ]),
  ];

  return [
    { title: 'Joueurs', rows: playersRows },
    { title: 'Classements', rows: standingsRows },
    { title: 'Matchs', rows: matchesRows },
    { title: 'Sondage', rows: surveyRows },
  ];
}

function escapeA1TabName(tabName: string): string {
  return `'${tabName.replace(/'/g, "''")}'`;
}

async function parseGoogleApiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    if (body?.error?.message) return body.error.message;
  } catch {
    // fallback
  }
  return `Erreur Google Sheets (${res.status})`;
}

/**
 * Fetches spreadsheet title and real tab names (never assumes "Sheet1").
 */
export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string,
): Promise<SpreadsheetMetadata> {
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  if (!res.ok) {
    throw new Error(await parseGoogleApiError(res));
  }
  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties?: { sheetId?: number; title?: string } }[];
  };
  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Feuille Google Sheets',
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}`,
    tabs: (data.sheets ?? []).map((s, idx) => ({
      sheetId: s.properties?.sheetId ?? idx,
      title: s.properties?.title ?? `Onglet ${idx + 1}`,
    })),
  };
}

/**
 * Reads values from a dynamically discovered tab name.
 */
export async function readSheetTabValues(
  accessToken: string,
  spreadsheetId: string,
  tabTitle: string,
): Promise<string[][]> {
  const range = `${escapeA1TabName(tabTitle)}!A1:K100`;
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  if (!res.ok) {
    throw new Error(await parseGoogleApiError(res));
  }
  const data = (await res.json()) as { values?: string[][] };
  return data.values ?? [];
}

/**
 * Creates a brand-new multi-tab Residence Cup spreadsheet and populates all tabs.
 * MUST only be called after explicit user confirmation in the UI.
 */
export async function createTournamentSpreadsheet(
  accessToken: string,
  spreadsheetTitle: string,
  tabs: TournamentSheetTabPayload[],
): Promise<{ spreadsheetId: string; spreadsheetUrl: string; title: string; totalRows: number }> {
  const createRes = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: spreadsheetTitle },
      sheets: tabs.map((tab) => ({ properties: { title: tab.title } })),
    }),
  });
  if (!createRes.ok) {
    throw new Error(await parseGoogleApiError(createRes));
  }
  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
  };

  const batchRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(created.spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: tabs.map((tab) => ({
          range: `${escapeA1TabName(tab.title)}!A1`,
          values: tab.rows,
        })),
      }),
    },
  );
  if (!batchRes.ok) {
    throw new Error(await parseGoogleApiError(batchRes));
  }

  const totalRows = tabs.reduce((sum, t) => sum + t.rows.length, 0);
  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}`,
    title: created.properties?.title || spreadsheetTitle,
    totalRows,
  };
}

/**
 * Updates an existing user-selected tab with the selected tournament table.
 * MUST only be called after explicit user confirmation in the UI.
 */
export async function writeTabToExistingSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  tabTitle: string,
  rows: (string | number)[][],
): Promise<{ updatedRows: number }> {
  const range = `${escapeA1TabName(tabTitle)}!A1`;
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: rows,
      }),
    },
  );
  if (!res.ok) {
    throw new Error(await parseGoogleApiError(res));
  }
  const result = (await res.json()) as { updatedRows?: number };
  return { updatedRows: result.updatedRows ?? rows.length };
}
