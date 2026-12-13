import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebaseClient';
import type { TournamentState } from '../types/tournament';
import type { StandingRow } from '../context/TournamentContext';

// Bounds synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  displayNameMax: 80,
  emailMax: 160,
  spreadsheetIdMax: 128,
  sheetTitleMax: 120,
  pseudoMin: 2,
  pseudoMax: 18,
  roomMin: 2,
  roomMax: 6,
  styleBadgeMax: 40,
  clubIdMax: 32,
  passCodeMax: 32,
  snapshotTitleMax: 80,
  winnerLabelMax: 60,
  standingsMaxItems: 16,
  matchesMaxItems: 32,
  summaryLineMax: 140,
  commentMax: 500,
  proposalTitleMax: 140,
  authorMax: 40,
} as const;

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  email: string;
  linkedSpreadsheetId: string;
  linkedSheetTitle: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CloudPlayerRegistration {
  id: string;
  ownerId: string;
  pseudo: string;
  room: string;
  building: 'Bâtiment A' | 'Bâtiment B' | 'Bâtiment C';
  position: 'ATT' | 'MIL' | 'DEF';
  styleBadge: string;
  clubId: string;
  passCode: string;
  poule: 'A' | 'B';
  status: 'active' | 'checked_in' | 'archived';
}

export interface CloudTournamentSnapshot {
  id: string;
  ownerId: string;
  title: string;
  phase: TournamentState['phase'];
  pouleAWinner: string;
  pouleBWinner: string;
  grandChampion: string;
  playersCount: number;
  matchesCount: number;
  pointsWallet: number;
  vaultOpen: boolean;
  status: 'active' | 'finalized';
  standingsSummary: string[];
  matchesSummary: string[];
}

export interface CloudSheetExportLog {
  id: string;
  ownerId: string;
  snapshotId: string;
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheetTabName: string;
  rowCount: number;
  direction: 'export' | 'import';
}

export interface CloudSurveyFeedback {
  id: string;
  ownerId: string;
  author: string;
  role: 'Joueur' | 'Organisateur' | 'Arbitre' | 'Vendeur BDE' | 'Spectateur';
  rating: number;
  preferredFormat: string;
  preferredSlot: string;
  comment: string;
  proposalTitle: string;
  status: 'open' | 'adopted';
}

function clampStr(value: string, max: number, fallback = ''): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

function sanitizeIdToken(value: string, max: number, fallback: string): string {
  const clean = value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, max);
  return clean || fallback;
}

export async function loadUserProfile(uid: string): Promise<CloudUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as CloudUserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(
  user: User,
  patch?: { linkedSpreadsheetId?: string; linkedSheetTitle?: string },
): Promise<CloudUserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const existingSnap = await getDoc(ref);
    const displayName = clampStr(
      user.displayName || user.email?.split('@')[0] || 'Résident Ivry',
      BLUEPRINT_LIMITS.displayNameMax,
      'Résident Ivry',
    );
    const email = clampStr(user.email || '', BLUEPRINT_LIMITS.emailMax, 'user@example.com');
    const cleanSheetId =
      patch?.linkedSpreadsheetId !== undefined
        ? patch.linkedSpreadsheetId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, BLUEPRINT_LIMITS.spreadsheetIdMax)
        : undefined;
    const cleanSheetTitle =
      patch?.linkedSheetTitle !== undefined
        ? patch.linkedSheetTitle.trim().slice(0, BLUEPRINT_LIMITS.sheetTitleMax)
        : undefined;

    if (!existingSnap.exists()) {
      const payload = {
        uid: user.uid,
        displayName,
        email,
        linkedSpreadsheetId: cleanSheetId ?? '',
        linkedSheetTitle: cleanSheetTitle ?? '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return {
        uid: user.uid,
        displayName,
        email,
        linkedSpreadsheetId: cleanSheetId ?? '',
        linkedSheetTitle: cleanSheetTitle ?? '',
      };
    }

    const prev = existingSnap.data() as CloudUserProfile;
    const nextLinkedId = cleanSheetId !== undefined ? cleanSheetId : prev.linkedSpreadsheetId || '';
    const nextLinkedTitle =
      cleanSheetTitle !== undefined ? cleanSheetTitle : prev.linkedSheetTitle || '';

    await updateDoc(ref, {
      displayName,
      linkedSpreadsheetId: nextLinkedId,
      linkedSheetTitle: nextLinkedTitle,
      updatedAt: serverTimestamp(),
    });

    return {
      uid: user.uid,
      displayName,
      email: prev.email,
      linkedSpreadsheetId: nextLinkedId,
      linkedSheetTitle: nextLinkedTitle,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePlayerRegistrationToCloud(
  uid: string,
  input: {
    pseudo: string;
    room: string;
    building: string;
    position: 'ATT' | 'MIL' | 'DEF';
    styleBadge: string;
    clubId: string;
    passCode: string;
    poule: 'A' | 'B';
  },
): Promise<CloudPlayerRegistration> {
  const regId = sanitizeIdToken(`reg_${uid}`, 64, 'reg_user');
  const path = `registrations/${regId}`;
  const ref = doc(db, 'registrations', regId);

  const validBuilding: CloudPlayerRegistration['building'] =
    input.building === 'Bâtiment A' || input.building === 'Bâtiment C'
      ? input.building
      : 'Bâtiment B';
  const cleanPseudo = clampStr(input.pseudo, BLUEPRINT_LIMITS.pseudoMax, 'Joueur');
  const safePseudo = cleanPseudo.length >= 2 ? cleanPseudo : 'Joueur';
  const cleanRoom = input.room.replace(/[^A-Za-z0-9-]/g, '').slice(0, BLUEPRINT_LIMITS.roomMax);
  const safeRoom = cleanRoom.length >= 2 ? cleanRoom : '204';
  const cleanClub = sanitizeIdToken(input.clubId, BLUEPRINT_LIMITS.clubIdMax, 'real');
  const cleanPass = input.passCode
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, BLUEPRINT_LIMITS.passCodeMax);
  const safePass = cleanPass.length >= 6 ? cleanPass : `IVRY94-${input.poule}-${safeRoom}`;
  const cleanStyle = clampStr(input.styleBadge, BLUEPRINT_LIMITS.styleBadgeMax, 'Roi du contre');

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        pseudo: safePseudo,
        room: safeRoom,
        building: validBuilding,
        position: input.position,
        styleBadge: cleanStyle.length >= 2 ? cleanStyle : 'Roi du contre',
        clubId: cleanClub,
        passCode: safePass,
        poule: input.poule,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        pseudo: safePseudo,
        room: safeRoom,
        building: validBuilding,
        position: input.position,
        styleBadge: cleanStyle.length >= 2 ? cleanStyle : 'Roi du contre',
        clubId: cleanClub,
        passCode: safePass,
        status: 'active',
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: regId,
      ownerId: uid,
      pseudo: safePseudo,
      room: safeRoom,
      building: validBuilding,
      position: input.position,
      styleBadge: cleanStyle,
      clubId: cleanClub,
      passCode: safePass,
      poule: input.poule,
      status: 'active',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserRegistrations(uid: string): Promise<CloudPlayerRegistration[]> {
  const path = 'registrations';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CloudPlayerRegistration, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTournamentSnapshotToCloud(
  uid: string,
  state: TournamentState,
  standingsA: StandingRow[],
  standingsB: StandingRow[],
  customTitle?: string,
): Promise<CloudTournamentSnapshot> {
  const snapshotId = sanitizeIdToken(`cup_${uid}`, 64, 'cup_main');
  const path = `tournamentSnapshots/${snapshotId}`;
  const ref = doc(db, 'tournamentSnapshots', snapshotId);

  const title = clampStr(
    customTitle || `Residence Cup Ivry 94 — ${state.phase}`,
    BLUEPRINT_LIMITS.snapshotTitleMax,
    'Residence Cup Ivry 94',
  );

  const standingsSummary = [
    ...standingsA.map(
      (r, idx) =>
        `Poule A #${idx + 1}: ${r.player.pseudo} (${r.club?.shortName ?? 'Libre'}) · ${r.pts} pts (${r.diff >= 0 ? `+${r.diff}` : r.diff})`,
    ),
    ...standingsB.map(
      (r, idx) =>
        `Poule B #${idx + 1}: ${r.player.pseudo} (${r.club?.shortName ?? 'Libre'}) · ${r.pts} pts (${r.diff >= 0 ? `+${r.diff}` : r.diff})`,
    ),
  ]
    .slice(0, BLUEPRINT_LIMITS.standingsMaxItems)
    .map((line) => line.slice(0, BLUEPRINT_LIMITS.summaryLineMax));

  const matchesSummary = state.matches
    .slice(0, BLUEPRINT_LIMITS.matchesMaxItems)
    .map((m) => {
      const home = state.players.find((p) => p.id === m.homePlayerId)?.shortName ?? m.homePlayerId;
      const away = state.players.find((p) => p.id === m.awayPlayerId)?.shortName ?? m.awayPlayerId;
      return `${m.group}: ${home} ${m.scoreH}-${m.scoreA} ${away} (${m.status})`.slice(
        0,
        BLUEPRINT_LIMITS.summaryLineMax,
      );
    });

  const commonFields = {
    title,
    phase: state.phase,
    pouleAWinner: clampStr(state.pouleAWinner, BLUEPRINT_LIMITS.winnerLabelMax),
    pouleBWinner: clampStr(state.pouleBWinner, BLUEPRINT_LIMITS.winnerLabelMax),
    grandChampion: clampStr(state.grandChampion, BLUEPRINT_LIMITS.winnerLabelMax),
    playersCount: Math.max(1, Math.min(32, state.players.length)),
    matchesCount: Math.max(0, Math.min(64, state.matches.length)),
    pointsWallet: Math.max(0, Math.min(100000, Math.round(state.pointsWallet))),
    vaultOpen: Boolean(state.vaultOpen),
    status: 'active' as const,
    standingsSummary,
    matchesSummary,
  };

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        ...commonFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...commonFields,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: snapshotId,
      ownerId: uid,
      ...commonFields,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserSnapshots(uid: string): Promise<CloudTournamentSnapshot[]> {
  const path = 'tournamentSnapshots';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CloudTournamentSnapshot, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function logSheetSyncToCloud(
  uid: string,
  snapshotId: string,
  input: {
    spreadsheetId: string;
    spreadsheetUrl: string;
    sheetTabName: string;
    rowCount: number;
    direction: 'export' | 'import';
  },
): Promise<CloudSheetExportLog> {
  const exportId = sanitizeIdToken(`exp_${Date.now()}`, 64, 'exp_1');
  const path = `tournamentSnapshots/${snapshotId}/sheetExports/${exportId}`;
  const ref = doc(db, 'tournamentSnapshots', snapshotId, 'sheetExports', exportId);

  const cleanSpreadsheetId = sanitizeIdToken(
    input.spreadsheetId,
    BLUEPRINT_LIMITS.spreadsheetIdMax,
    'sheet',
  );
  const cleanUrl = clampStr(
    input.spreadsheetUrl,
    300,
    `https://docs.google.com/spreadsheets/d/${cleanSpreadsheetId}`,
  );
  const cleanTab = clampStr(input.sheetTabName, 80, 'Tournoi');
  const safeRows = Math.max(0, Math.min(5000, Math.round(input.rowCount)));

  try {
    await setDoc(ref, {
      ownerId: uid,
      snapshotId,
      spreadsheetId: cleanSpreadsheetId,
      spreadsheetUrl: cleanUrl,
      sheetTabName: cleanTab,
      rowCount: safeRows,
      direction: input.direction,
      createdAt: serverTimestamp(),
    });
    return {
      id: exportId,
      ownerId: uid,
      snapshotId,
      spreadsheetId: cleanSpreadsheetId,
      spreadsheetUrl: cleanUrl,
      sheetTabName: cleanTab,
      rowCount: safeRows,
      direction: input.direction,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadSheetExportLogs(
  uid: string,
  snapshotId: string,
): Promise<CloudSheetExportLog[]> {
  const path = `tournamentSnapshots/${snapshotId}/sheetExports`;
  try {
    const q = query(
      collection(db, 'tournamentSnapshots', snapshotId, 'sheetExports'),
      where('ownerId', '==', uid),
      limit(15),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CloudSheetExportLog, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSurveyFeedbackToCloud(
  uid: string,
  input: {
    author: string;
    role: CloudSurveyFeedback['role'];
    rating: number;
    preferredFormat: string;
    preferredSlot: string;
    comment: string;
    proposalTitle?: string;
  },
): Promise<CloudSurveyFeedback> {
  const feedbackId = sanitizeIdToken(`fb_${Date.now()}`, 64, 'fb_1');
  const path = `surveyFeedback/${feedbackId}`;
  const ref = doc(db, 'surveyFeedback', feedbackId);

  const author = clampStr(input.author, BLUEPRINT_LIMITS.authorMax, 'Résident');
  const safeAuthor = author.length >= 2 ? author : 'Résident';
  const preferredFormat = clampStr(input.preferredFormat, 60, '16 joueurs');
  const preferredSlot = clampStr(input.preferredSlot, 60, 'Vendredi 20h30');
  const comment = clampStr(input.comment, BLUEPRINT_LIMITS.commentMax, '');
  const proposalTitle = clampStr(input.proposalTitle || '', BLUEPRINT_LIMITS.proposalTitleMax, '');
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));

  try {
    await setDoc(ref, {
      ownerId: uid,
      author: safeAuthor,
      role: input.role,
      rating,
      preferredFormat,
      preferredSlot,
      comment,
      proposalTitle,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: feedbackId,
      ownerId: uid,
      author: safeAuthor,
      role: input.role,
      rating,
      preferredFormat,
      preferredSlot,
      comment,
      proposalTitle,
      status: 'open',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadUserSurveyFeedback(uid: string): Promise<CloudSurveyFeedback[]> {
  const path = 'surveyFeedback';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(15));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CloudSurveyFeedback, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
