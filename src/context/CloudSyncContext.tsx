import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  clearCachedSheetsAccessToken,
  getCachedSheetsAccessToken,
  initFirebaseAuth,
  signInWithGoogleSheets,
  signOutGoogle,
  testFirestoreConnection,
} from '../services/firebaseClient';
import {
  loadSheetExportLogs,
  loadUserProfile,
  loadUserRegistrations,
  loadUserSnapshots,
  loadUserSurveyFeedback,
  logSheetSyncToCloud,
  savePlayerRegistrationToCloud,
  saveSurveyFeedbackToCloud,
  saveTournamentSnapshotToCloud,
  upsertUserProfile,
  type CloudPlayerRegistration,
  type CloudSheetExportLog,
  type CloudSurveyFeedback,
  type CloudTournamentSnapshot,
  type CloudUserProfile,
} from '../services/firestoreSyncService';
import {
  buildTournamentSheetTabs,
  createTournamentSpreadsheet,
  fetchSpreadsheetMetadata,
  readSheetTabValues,
  writeTabToExistingSpreadsheet,
  type SpreadsheetMetadata,
} from '../services/googleSheetsService';
import { useTournament } from './TournamentContext';
import { buildIvryPassCode } from '../utils/gameMotionSystem';

interface CloudSyncContextValue {
  drawerOpen: boolean;
  openDrawer: (initialTab?: 'firebase' | 'sheets') => void;
  closeDrawer: () => void;
  activeTab: 'firebase' | 'sheets';
  setActiveTab: (tab: 'firebase' | 'sheets') => void;
  authReady: boolean;
  user: User | null;
  hasSheetsToken: boolean;
  isSigningIn: boolean;
  isBusy: boolean;
  errorMessage: string | null;
  clearError: () => void;
  userProfile: CloudUserProfile | null;
  registrations: CloudPlayerRegistration[];
  snapshots: CloudTournamentSnapshot[];
  exportLogs: CloudSheetExportLog[];
  cloudFeedback: CloudSurveyFeedback[];
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshCloudData: () => Promise<void>;
  syncActiveRegistration: (override?: {
    pseudo?: string;
    room?: string;
    building?: string;
    position?: 'ATT' | 'MIL' | 'DEF';
    styleBadge?: string;
    clubId?: string;
  }) => Promise<void>;
  syncTournamentSnapshot: (customTitle?: string) => Promise<CloudTournamentSnapshot | null>;
  syncLatestSurvey: () => Promise<void>;
  // Google Sheets operations
  inspectSpreadsheet: (spreadsheetId: string) => Promise<SpreadsheetMetadata | null>;
  readTab: (spreadsheetId: string, tabTitle: string) => Promise<string[][]>;
  createNewTournamentSheet: (
    title: string,
  ) => Promise<{ spreadsheetId: string; spreadsheetUrl: string; title: string; totalRows: number } | null>;
  updateExistingSheetTab: (
    spreadsheetId: string,
    spreadsheetTitle: string,
    tabTitle: string,
    datasetKey: 'Joueurs' | 'Classements' | 'Matchs' | 'Sondage',
  ) => Promise<{ updatedRows: number } | null>;
}

const CloudSyncContext = createContext<CloudSyncContextValue | null>(null);

export function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  const { state, activePlayer, getPlayerClub, getStandings, showToast } = useTournament();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'firebase' | 'sheets'>('sheets');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasSheetsToken, setHasSheetsToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [userProfile, setUserProfile] = useState<CloudUserProfile | null>(null);
  const [registrations, setRegistrations] = useState<CloudPlayerRegistration[]>([]);
  const [snapshots, setSnapshots] = useState<CloudTournamentSnapshot[]>([]);
  const [exportLogs, setExportLogs] = useState<CloudSheetExportLog[]>([]);
  const [cloudFeedback, setCloudFeedback] = useState<CloudSurveyFeedback[]>([]);

  const loadAllCloudData = useCallback(async (currentUser: User) => {
    try {
      const [profile, regs, snaps, feedbacks] = await Promise.all([
        loadUserProfile(currentUser.uid),
        loadUserRegistrations(currentUser.uid),
        loadUserSnapshots(currentUser.uid),
        loadUserSurveyFeedback(currentUser.uid),
      ]);
      setUserProfile(profile);
      setRegistrations(regs);
      setSnapshots(snaps);
      setCloudFeedback(feedbacks);

      if (snaps[0]) {
        const logs = await loadSheetExportLogs(currentUser.uid, snaps[0].id);
        setExportLogs(logs);
      } else {
        setExportLogs([]);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erreur de lecture Firestore.');
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    const unsubscribe = initFirebaseAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setHasSheetsToken(Boolean(token));
        setAuthReady(true);
        void loadAllCloudData(authedUser);
      },
      () => {
        setUser(null);
        setHasSheetsToken(false);
        setUserProfile(null);
        setRegistrations([]);
        setSnapshots([]);
        setExportLogs([]);
        setCloudFeedback([]);
        setAuthReady(true);
      },
    );
    return unsubscribe;
  }, [loadAllCloudData]);

  const openDrawer = useCallback((initialTab: 'firebase' | 'sheets' = 'sheets') => {
    setActiveTab(initialTab);
    setErrorMessage(null);
    setDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const clearError = useCallback(() => setErrorMessage(null), []);

  const signIn = useCallback(async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      const result = await signInWithGoogleSheets();
      setUser(result.user);
      setHasSheetsToken(Boolean(result.accessToken));
      const profile = await upsertUserProfile(result.user);
      setUserProfile(profile);
      await loadAllCloudData(result.user);
      showToast('Connecté avec Google (Firebase & Sheets)');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'La connexion Google a échoué ou a été annulée.',
      );
    } finally {
      setIsSigningIn(false);
    }
  }, [loadAllCloudData, showToast]);

  const signOut = useCallback(async () => {
    setErrorMessage(null);
    await signOutGoogle();
    showToast('Déconnecté de Google');
  }, [showToast]);

  const refreshCloudData = useCallback(async () => {
    if (!user) return;
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await loadAllCloudData(user);
    } finally {
      setIsBusy(false);
    }
  }, [user, loadAllCloudData]);

  const syncActiveRegistration = useCallback(
    async (override?: {
      pseudo?: string;
      room?: string;
      building?: string;
      position?: 'ATT' | 'MIL' | 'DEF';
      styleBadge?: string;
      clubId?: string;
    }) => {
      if (!user) {
        setErrorMessage('Connecte-toi avec Google pour sauvegarder dans Firebase.');
        return;
      }
      setIsBusy(true);
      setErrorMessage(null);
      try {
        const club = getPlayerClub(activePlayer.id);
        const pseudo = override?.pseudo ?? activePlayer.pseudo;
        const room = override?.room ?? activePlayer.room;
        const saved = await savePlayerRegistrationToCloud(user.uid, {
          pseudo,
          room,
          building: override?.building ?? activePlayer.building,
          position: override?.position ?? activePlayer.pos,
          styleBadge: override?.styleBadge ?? activePlayer.styleBadge,
          clubId: override?.clubId ?? club?.id ?? 'real',
          passCode: buildIvryPassCode(room, activePlayer.poule),
          poule: activePlayer.poule,
        });
        setRegistrations((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
        showToast('Profil joueur enregistré dans Firebase');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Échec de sauvegarde Firestore.');
      } finally {
        setIsBusy(false);
      }
    },
    [user, activePlayer, getPlayerClub, showToast],
  );

  const syncTournamentSnapshot = useCallback(
    async (customTitle?: string): Promise<CloudTournamentSnapshot | null> => {
      if (!user) {
        setErrorMessage('Connecte-toi avec Google pour synchroniser le tournoi.');
        return null;
      }
      setIsBusy(true);
      setErrorMessage(null);
      try {
        const saved = await saveTournamentSnapshotToCloud(
          user.uid,
          state,
          getStandings('A'),
          getStandings('B'),
          customTitle,
        );
        setSnapshots((prev) => [saved, ...prev.filter((s) => s.id !== saved.id)]);
        showToast('État du tournoi sauvegardé dans Firestore');
        return saved;
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Échec de sauvegarde du tournoi.');
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [user, state, getStandings, showToast],
  );

  const syncLatestSurvey = useCallback(async () => {
    if (!user) {
      setErrorMessage('Connecte-toi avec Google pour sauvegarder un avis.');
      return;
    }
    const latest = state.surveyResponses[0];
    if (!latest) return;
    setIsBusy(true);
    setErrorMessage(null);
    try {
      const saved = await saveSurveyFeedbackToCloud(user.uid, {
        author: latest.author,
        role: latest.role,
        rating: latest.rating,
        preferredFormat: latest.preferredFormat,
        preferredSlot: latest.preferredSlot,
        comment: latest.comment,
        proposalTitle: state.improvementProposals[0]?.title ?? '',
      });
      setCloudFeedback((prev) => [saved, ...prev]);
      showToast('Retour sondage enregistré dans Firebase');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Échec de sauvegarde sondage.');
    } finally {
      setIsBusy(false);
    }
  }, [user, state.surveyResponses, state.improvementProposals, showToast]);

  const requireSheetsToken = useCallback((): string | null => {
    const token = getCachedSheetsAccessToken();
    if (!token) {
      setHasSheetsToken(false);
      setErrorMessage(
        'Reconnecte-toi avec Google pour autoriser la session Google Sheets en mémoire.',
      );
      return null;
    }
    return token;
  }, []);

  const inspectSpreadsheet = useCallback(
    async (spreadsheetId: string): Promise<SpreadsheetMetadata | null> => {
      const token = requireSheetsToken();
      if (!token) return null;
      setIsBusy(true);
      setErrorMessage(null);
      try {
        const meta = await fetchSpreadsheetMetadata(token, spreadsheetId);
        if (user) {
          const updatedProfile = await upsertUserProfile(user, {
            linkedSpreadsheetId: meta.spreadsheetId,
            linkedSheetTitle: meta.title,
          });
          setUserProfile(updatedProfile);
        }
        return meta;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erreur lecture Google Sheets.';
        if (msg.includes('401') || msg.toLowerCase().includes('unauthenticated')) {
          clearCachedSheetsAccessToken();
          setHasSheetsToken(false);
        }
        setErrorMessage(msg);
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [requireSheetsToken, user],
  );

  const readTab = useCallback(
    async (spreadsheetId: string, tabTitle: string): Promise<string[][]> => {
      const token = requireSheetsToken();
      if (!token) return [];
      setIsBusy(true);
      setErrorMessage(null);
      try {
        const rows = await readSheetTabValues(token, spreadsheetId, tabTitle);
        return rows;
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Impossible de lire cet onglet.');
        return [];
      } finally {
        setIsBusy(false);
      }
    },
    [requireSheetsToken],
  );

  const createNewTournamentSheet = useCallback(
    async (title: string) => {
      const token = requireSheetsToken();
      if (!token || !user) return null;
      setIsBusy(true);
      setErrorMessage(null);
      try {
        const tabs = buildTournamentSheetTabs(state, getStandings('A'), getStandings('B'));
        const created = await createTournamentSpreadsheet(token, title, tabs);

        const updatedProfile = await upsertUserProfile(user, {
          linkedSpreadsheetId: created.spreadsheetId,
          linkedSheetTitle: created.title,
        });
        setUserProfile(updatedProfile);

        // Ensure parent snapshot exists in Firestore, then log export under Master Gate
        const snap =
          snapshots[0] ??
          (await saveTournamentSnapshotToCloud(
            user.uid,
            state,
            getStandings('A'),
            getStandings('B'),
          ));
        if (snap) {
          setSnapshots((prev) => [snap, ...prev.filter((s) => s.id !== snap.id)]);
          const log = await logSheetSyncToCloud(user.uid, snap.id, {
            spreadsheetId: created.spreadsheetId,
            spreadsheetUrl: created.spreadsheetUrl,
            sheetTabName: '4 onglets (Joueurs, Classements, Matchs, Sondage)',
            rowCount: created.totalRows,
            direction: 'export',
          });
          setExportLogs((prev) => [log, ...prev]);
        }

        showToast(`Feuille Google Sheets créée (${created.totalRows} lignes)`);
        return created;
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Échec création Google Sheets.');
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [requireSheetsToken, user, state, getStandings, snapshots, showToast],
  );

  const updateExistingSheetTab = useCallback(
    async (
      spreadsheetId: string,
      spreadsheetTitle: string,
      tabTitle: string,
      datasetKey: 'Joueurs' | 'Classements' | 'Matchs' | 'Sondage',
    ) => {
      const token = requireSheetsToken();
      if (!token || !user) return null;
      setIsBusy(true);
      setErrorMessage(null);
      try {
        const tabs = buildTournamentSheetTabs(state, getStandings('A'), getStandings('B'));
        const target = tabs.find((t) => t.title === datasetKey) ?? tabs[0];
        const res = await writeTabToExistingSpreadsheet(
          token,
          spreadsheetId,
          tabTitle,
          target.rows,
        );

        const updatedProfile = await upsertUserProfile(user, {
          linkedSpreadsheetId: spreadsheetId,
          linkedSheetTitle: spreadsheetTitle,
        });
        setUserProfile(updatedProfile);

        const snap =
          snapshots[0] ??
          (await saveTournamentSnapshotToCloud(
            user.uid,
            state,
            getStandings('A'),
            getStandings('B'),
          ));
        if (snap) {
          setSnapshots((prev) => [snap, ...prev.filter((s) => s.id !== snap.id)]);
          const log = await logSheetSyncToCloud(user.uid, snap.id, {
            spreadsheetId,
            spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
            sheetTabName: tabTitle,
            rowCount: res.updatedRows,
            direction: 'export',
          });
          setExportLogs((prev) => [log, ...prev]);
        }

        showToast(`Onglet « ${tabTitle} » mis à jour (${res.updatedRows} lignes)`);
        return res;
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Échec mise à jour Google Sheets.');
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    [requireSheetsToken, user, state, getStandings, snapshots, showToast],
  );

  return (
    <CloudSyncContext.Provider
      value={{
        drawerOpen,
        openDrawer,
        closeDrawer,
        activeTab,
        setActiveTab,
        authReady,
        user,
        hasSheetsToken,
        isSigningIn,
        isBusy,
        errorMessage,
        clearError,
        userProfile,
        registrations,
        snapshots,
        exportLogs,
        cloudFeedback,
        signIn,
        signOut,
        refreshCloudData,
        syncActiveRegistration,
        syncTournamentSnapshot,
        syncLatestSurvey,
        inspectSpreadsheet,
        readTab,
        createNewTournamentSheet,
        updateExistingSheetTab,
      }}
    >
      {children}
    </CloudSyncContext.Provider>
  );
}

export function useCloudSync() {
  const ctx = useContext(CloudSyncContext);
  if (!ctx) throw new Error('useCloudSync must be used inside CloudSyncProvider');
  return ctx;
}
