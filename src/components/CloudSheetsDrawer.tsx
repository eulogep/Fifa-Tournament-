import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useCloudSync } from '../context/CloudSyncContext';
import { useTournament } from '../context/TournamentContext';
import {
  buildTournamentSheetTabs,
  extractSpreadsheetId,
  type SpreadsheetMetadata,
} from '../services/googleSheetsService';
import { MOTION_CURVES } from '../utils/gameMotionSystem';

interface PendingMutation {
  kind: 'create' | 'overwrite';
  title: string;
  description: string;
  details: string[];
  onConfirm: () => Promise<void>;
}

/**
 * Official Google Sign-In button matching Google Identity branding guidelines.
 */
export function GoogleSignInButton({
  onClick,
  disabled,
  label = 'Sign in with Google',
}: {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center justify-center gap-3 whitespace-nowrap shrink-0 bg-white hover:bg-[#F8FAFC] text-[#1F1F1F] border border-[#747775] rounded-[4px] px-4 py-2.5 text-sm font-medium shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="block shrink-0"
      >
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export function CloudSheetsDrawer() {
  const {
    drawerOpen,
    closeDrawer,
    activeTab,
    setActiveTab,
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
    syncActiveRegistration,
    syncTournamentSnapshot,
    syncLatestSurvey,
    inspectSpreadsheet,
    readTab,
    createNewTournamentSheet,
    updateExistingSheetTab,
  } = useCloudSync();

  const { state, getStandings } = useTournament();

  const [newSheetTitle, setNewSheetTitle] = useState('Residence Cup Ivry 94 — Officiel');
  const [sheetUrlInput, setSheetUrlInput] = useState('');
  const [sheetMeta, setSheetMeta] = useState<SpreadsheetMetadata | null>(null);
  const [selectedTabTitle, setSelectedTabTitle] = useState<string>('');
  const [datasetToWrite, setDatasetToWrite] = useState<
    'Joueurs' | 'Classements' | 'Matchs' | 'Sondage'
  >('Classements');
  const [previewRows, setPreviewRows] = useState<string[][] | null>(null);
  const [lastCreatedUrl, setLastCreatedUrl] = useState<string | null>(null);
  const [pendingMutation, setPendingMutation] = useState<PendingMutation | null>(null);

  useEffect(() => {
    if (userProfile?.linkedSpreadsheetId && !sheetUrlInput) {
      setSheetUrlInput(userProfile.linkedSpreadsheetId);
    }
  }, [userProfile?.linkedSpreadsheetId, sheetUrlInput]);

  const tabPreviewCounts = useMemo(() => {
    const tabs = buildTournamentSheetTabs(state, getStandings('A'), getStandings('B'));
    return {
      tabs,
      totalRows: tabs.reduce((sum, t) => sum + t.rows.length, 0),
    };
  }, [state, getStandings]);

  const handleInspectSheet = async () => {
    clearError();
    const id = extractSpreadsheetId(sheetUrlInput);
    if (!id) {
      setPreviewRows(null);
      setSheetMeta(null);
      return;
    }
    const meta = await inspectSpreadsheet(id);
    if (meta) {
      setSheetMeta(meta);
      setSelectedTabTitle(meta.tabs[0]?.title ?? '');
      setPreviewRows(null);
    }
  };

  const handleReadSelectedTab = async () => {
    if (!sheetMeta || !selectedTabTitle) return;
    const rows = await readTab(sheetMeta.spreadsheetId, selectedTabTitle);
    setPreviewRows(rows);
  };

  const requestCreateSheet = () => {
    const cleanTitle = newSheetTitle.trim() || 'Residence Cup Ivry 94 — Officiel';
    setPendingMutation({
      kind: 'create',
      title: 'Créer une nouvelle feuille Google Sheets ?',
      description: `Cette action va créer le document « ${cleanTitle} » dans ton compte Google Sheets et y écrire les données du tournoi.`,
      details: [
        `4 onglets créés : Joueurs, Classements, Matchs, Sondage`,
        `${tabPreviewCounts.totalRows} lignes écrites au total`,
        `Journal d'export enregistré dans ton espace Firebase`,
      ],
      onConfirm: async () => {
        const res = await createNewTournamentSheet(cleanTitle);
        if (res) {
          setLastCreatedUrl(res.spreadsheetUrl);
          setSheetUrlInput(res.spreadsheetId);
        }
      },
    });
  };

  const requestOverwriteTab = () => {
    if (!sheetMeta || !selectedTabTitle) return;
    const targetDataset =
      tabPreviewCounts.tabs.find((t) => t.title === datasetToWrite) ?? tabPreviewCounts.tabs[0];
    setPendingMutation({
      kind: 'overwrite',
      title: `Mettre à jour l'onglet « ${selectedTabTitle} » ?`,
      description: `Les cellules à partir de A1 dans « ${sheetMeta.title} » (onglet « ${selectedTabTitle} ») seront remplacées par le tableau ${datasetToWrite}.`,
      details: [
        `Document cible : ${sheetMeta.title}`,
        `Onglet modifié : ${selectedTabTitle}`,
        `Données écrites : ${targetDataset.rows.length} lignes (${datasetToWrite})`,
      ],
      onConfirm: async () => {
        await updateExistingSheetTab(
          sheetMeta.spreadsheetId,
          sheetMeta.title,
          selectedTabTitle,
          datasetToWrite,
        );
        const refreshed = await readTab(sheetMeta.spreadsheetId, selectedTabTitle);
        setPreviewRows(refreshed);
      },
    });
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#070911]/80 backdrop-blur-sm flex justify-end"
          onClick={closeDrawer}
        >
          <motion.aside
            aria-label="Synchronisation Firebase & Google Sheets"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: MOTION_CURVES.TRAJECTORY }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#0E1220] border-l border-[#F4F2EC]/15 h-full overflow-y-auto p-6 flex flex-col gap-5 text-[#F4F2EC]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#F4F2EC]/12 pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                  FIREBASE CLOUD &amp; GOOGLE SHEETS
                </span>
                <h2 className="font-athletic uppercase text-3xl font-extrabold leading-none">
                  Synchronisation &amp; Tableur Officiel
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fermer le panneau Cloud et Google Sheets"
                onClick={closeDrawer}
                className="w-10 h-10 clip-kickoff-sm bg-[#161C30] border border-[#F4F2EC]/15 hover:border-[#FF4D2A] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Auth Gate Card */}
            <div className="clip-kickoff-sm bg-[#161C30] border border-[#F4F2EC]/14 p-4 flex flex-wrap items-center justify-between gap-4">
              {user ? (
                <>
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C8E6FF]">
                      Compte Google connecté
                    </span>
                    <span className="font-label text-sm font-bold text-[#F4F2EC] truncate">
                      {user.displayName || user.email}
                    </span>
                    <span className="font-mono text-[11px] text-[#8C99B3] truncate">
                      {user.email} · {hasSheetsToken ? 'Session Sheets active' : 'Reconnecter pour Sheets'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!hasSheetsToken && (
                      <GoogleSignInButton
                        onClick={signIn}
                        disabled={isSigningIn}
                        label="Autoriser Sheets"
                      />
                    )}
                    <button
                      type="button"
                      onClick={signOut}
                      className="px-3 py-2 clip-kickoff-sm bg-[#0E1220] border border-[#F4F2EC]/20 hover:border-[#FF4D2A] font-mono text-xs font-bold text-[#F4F2EC] cursor-pointer"
                    >
                      Déconnexion
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-sm font-bold text-[#F4F2EC]">
                      Connecte ton compte Google
                    </span>
                    <span className="font-body text-xs text-[#A9B4CC]">
                      Sauvegarde tes tournois dans Firebase et exporte/lis tes classements dans
                      Google Sheets.
                    </span>
                  </div>
                  <GoogleSignInButton onClick={signIn} disabled={isSigningIn} />
                </div>
              )}
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="bg-[#FF4D2A]/15 border border-[#FF4D2A] p-3.5 flex items-start justify-between gap-3"
              >
                <span className="font-mono text-xs text-[#F4F2EC] break-words">{errorMessage}</span>
                <button
                  type="button"
                  onClick={clearError}
                  className="text-xs font-mono text-[#FF4D2A] font-bold shrink-0 cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2" role="tablist" aria-label="Services connectés">
              {[
                { id: 'sheets' as const, label: 'Google Sheets' },
                { id: 'firebase' as const, label: 'Firebase Cloud (Firestore)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 clip-kickoff-sm font-mono text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-[#FF4D2A] text-[#F4F2EC]'
                      : 'bg-[#161C30] text-[#A9B4CC] hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: GOOGLE SHEETS */}
            {activeTab === 'sheets' && (
              <div className="flex flex-col gap-5">
                {/* Export New Multi-Tab Spreadsheet */}
                <div className="bg-[#161C30] border border-[#F4F2EC]/12 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-athletic uppercase text-2xl font-extrabold">
                      Exporter le tournoi vers Google Sheets
                    </h3>
                    <span className="font-mono text-[11px] text-[#FF4D2A] font-bold">
                      4 onglets · {tabPreviewCounts.totalRows} lignes
                    </span>
                  </div>
                  <p className="font-body text-xs text-[#C7D0E2]">
                    Crée une feuille complète avec les onglets Joueurs, Classements, Matchs et
                    Sondage. Une confirmation explicite est demandée avant toute écriture.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={newSheetTitle}
                      onChange={(e) => setNewSheetTitle(e.target.value)}
                      placeholder="Nom de la feuille Google Sheets"
                      className="flex-1 bg-[#0E1220] border border-[#F4F2EC]/20 px-3 py-2 text-sm text-[#F4F2EC] focus:outline-none focus:border-[#FF4D2A]"
                    />
                    <button
                      type="button"
                      disabled={!user || !hasSheetsToken || isBusy}
                      onClick={requestCreateSheet}
                      className="px-4 py-2 clip-kickoff-sm bg-[#FF4D2A] hover:bg-[#FF6142] disabled:opacity-40 font-athletic uppercase text-sm font-extrabold text-[#F4F2EC] whitespace-nowrap cursor-pointer"
                    >
                      Créer &amp; Exporter
                    </button>
                  </div>
                  {lastCreatedUrl && (
                    <a
                      href={lastCreatedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs text-[#C8E6FF] underline underline-offset-4 break-all"
                    >
                      Ouvrir la feuille créée dans Google Sheets ↗
                    </a>
                  )}
                </div>

                {/* Read or Update Existing Spreadsheet */}
                <div className="bg-[#161C30] border border-[#F4F2EC]/12 p-4 flex flex-col gap-3">
                  <h3 className="font-athletic uppercase text-2xl font-extrabold">
                    Lire ou mettre à jour une feuille existante
                  </h3>
                  <p className="font-body text-xs text-[#C7D0E2]">
                    Colle l&apos;URL ou l&apos;ID de ta feuille Google Sheets pour découvrir ses
                    onglets réels (sans supposer &quot;Sheet1&quot;), consulter les lignes ou
                    synchroniser un tableau.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={sheetUrlInput}
                      onChange={(e) => setSheetUrlInput(e.target.value)}
                      placeholder="https://docs.google.com/spreadsheets/d/... ou ID"
                      className="flex-1 bg-[#0E1220] border border-[#F4F2EC]/20 px-3 py-2 font-mono text-xs text-[#F4F2EC] focus:outline-none focus:border-[#FF4D2A]"
                    />
                    <button
                      type="button"
                      disabled={!user || !hasSheetsToken || isBusy || !extractSpreadsheetId(sheetUrlInput)}
                      onClick={handleInspectSheet}
                      className="px-4 py-2 clip-kickoff-sm bg-[#F4F2EC] text-[#0E1220] hover:bg-white disabled:opacity-40 font-athletic uppercase text-sm font-extrabold whitespace-nowrap cursor-pointer"
                    >
                      Charger les onglets
                    </button>
                  </div>

                  {sheetMeta && (
                    <div className="border-t border-[#F4F2EC]/12 pt-3 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="font-label text-sm font-bold text-[#F4F2EC]">
                          {sheetMeta.title}
                        </span>
                        <a
                          href={sheetMeta.spreadsheetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-[11px] text-[#C8E6FF] underline"
                        >
                          Ouvrir ↗
                        </a>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="font-mono text-[10px] uppercase text-[#8C99B3]">
                            Onglet détecté
                          </span>
                          <select
                            value={selectedTabTitle}
                            onChange={(e) => setSelectedTabTitle(e.target.value)}
                            className="bg-[#0E1220] border border-[#F4F2EC]/20 px-3 py-2 text-xs font-mono text-[#F4F2EC]"
                          >
                            {sheetMeta.tabs.map((tab) => (
                              <option key={tab.sheetId} value={tab.title}>
                                {tab.title}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1">
                          <span className="font-mono text-[10px] uppercase text-[#8C99B3]">
                            Tableau à écrire
                          </span>
                          <select
                            value={datasetToWrite}
                            onChange={(e) =>
                              setDatasetToWrite(
                                e.target.value as 'Joueurs' | 'Classements' | 'Matchs' | 'Sondage',
                              )
                            }
                            className="bg-[#0E1220] border border-[#F4F2EC]/20 px-3 py-2 text-xs font-mono text-[#F4F2EC]"
                          >
                            <option value="Joueurs">Joueurs &amp; Pass</option>
                            <option value="Classements">Classements Poules A &amp; B</option>
                            <option value="Matchs">Matchs &amp; Scores</option>
                            <option value="Sondage">Sondage &amp; Idées</option>
                          </select>
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy || !selectedTabTitle}
                          onClick={handleReadSelectedTab}
                          className="px-3.5 py-2 clip-kickoff-sm bg-[#0E1220] border border-[#F4F2EC]/20 hover:border-[#C8E6FF] font-mono text-xs font-bold text-[#F4F2EC] cursor-pointer"
                        >
                          Lire cet onglet
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || !selectedTabTitle}
                          onClick={requestOverwriteTab}
                          className="px-3.5 py-2 clip-kickoff-sm bg-[#FF4D2A] hover:bg-[#FF6142] font-mono text-xs font-bold text-[#F4F2EC] cursor-pointer"
                        >
                          Écrire « {datasetToWrite} » dans cet onglet
                        </button>
                      </div>
                    </div>
                  )}

                  {previewRows && (
                    <div className="border-t border-[#F4F2EC]/12 pt-3 flex flex-col gap-2">
                      <span className="font-mono text-[10px] uppercase text-[#C8E6FF]">
                        Aperçu en direct ({previewRows.length} lignes lues)
                      </span>
                      {previewRows.length === 0 ? (
                        <p className="font-mono text-xs text-[#8C99B3]">Cet onglet est vide.</p>
                      ) : (
                        <div className="overflow-x-auto max-h-60 border border-[#F4F2EC]/12 bg-[#0E1220]">
                          <table className="w-full text-left font-mono text-[11px] border-collapse">
                            <tbody>
                              {previewRows.slice(0, 25).map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className={
                                    rIdx === 0
                                      ? 'bg-[#161C30] text-[#FF4D2A] font-bold'
                                      : 'border-t border-[#F4F2EC]/10 text-[#D8E0F0]'
                                  }
                                >
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-2.5 py-1.5 whitespace-nowrap">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: FIREBASE CLOUD */}
            {activeTab === 'firebase' && (
              <div className="flex flex-col gap-4">
                <div className="bg-[#161C30] border border-[#F4F2EC]/12 p-4 flex flex-col gap-3">
                  <h3 className="font-athletic uppercase text-2xl font-extrabold">
                    Sauvegarde Cloud Firestore
                  </h3>
                  <p className="font-body text-xs text-[#C7D0E2]">
                    Persiste ton identité joueur, l&apos;état du tournoi et tes retours de sondage
                    dans ta base Firestore sécurisée.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!user || isBusy}
                      onClick={() => void syncActiveRegistration()}
                      className="px-3.5 py-2 clip-kickoff-sm bg-[#FF4D2A] hover:bg-[#FF6142] disabled:opacity-40 font-mono text-xs font-bold text-[#F4F2EC] cursor-pointer"
                    >
                      Sauvegarder ma Carte &amp; Pass
                    </button>
                    <button
                      type="button"
                      disabled={!user || isBusy}
                      onClick={() => void syncTournamentSnapshot()}
                      className="px-3.5 py-2 clip-kickoff-sm bg-[#F4F2EC] text-[#0E1220] hover:bg-white disabled:opacity-40 font-mono text-xs font-bold cursor-pointer"
                    >
                      Sauvegarder le Tournoi
                    </button>
                    <button
                      type="button"
                      disabled={!user || isBusy}
                      onClick={() => void syncLatestSurvey()}
                      className="px-3.5 py-2 clip-kickoff-sm bg-[#0E1220] border border-[#F4F2EC]/20 hover:border-[#C8E6FF] disabled:opacity-40 font-mono text-xs font-bold text-[#F4F2EC] cursor-pointer"
                    >
                      Archiver le dernier sondage
                    </button>
                  </div>
                </div>

                {/* Saved Registrations */}
                <div className="bg-[#161C30] border border-[#F4F2EC]/12 p-4 flex flex-col gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF4D2A]">
                    Inscriptions Cloud ({registrations.length})
                  </span>
                  {registrations.length === 0 ? (
                    <p className="font-body text-xs text-[#8C99B3]">
                      Aucune inscription enregistrée dans le cloud pour l&apos;instant.
                    </p>
                  ) : (
                    registrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="bg-[#0E1220] border border-[#F4F2EC]/10 p-3 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#F4F2EC]">
                            {reg.pseudo} · {reg.building} Ch. {reg.room}
                          </div>
                          <div className="font-mono text-[11px] text-[#8C99B3]">
                            {reg.position} · Club {reg.clubId} · {reg.passCode}
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-[#C8E6FF] uppercase">
                          {reg.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Saved Tournament Snapshots & Export History */}
                <div className="bg-[#161C30] border border-[#F4F2EC]/12 p-4 flex flex-col gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#C8E6FF]">
                    Snapshots Tournoi ({snapshots.length}) · Exports Sheets ({exportLogs.length}) ·
                    Sondages ({cloudFeedback.length})
                  </span>
                  {snapshots.length === 0 ? (
                    <p className="font-body text-xs text-[#8C99B3]">
                      Clique sur « Sauvegarder le Tournoi » pour synchroniser les poules et matchs.
                    </p>
                  ) : (
                    snapshots.map((snap) => (
                      <div
                        key={snap.id}
                        className="bg-[#0E1220] border border-[#F4F2EC]/10 p-3 flex flex-col gap-1 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-[#F4F2EC]">{snap.title}</strong>
                          <span className="font-mono text-[10px] text-[#FF4D2A] uppercase">
                            {snap.phase}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[#8C99B3]">
                          {snap.playersCount} joueurs · {snap.matchesCount} matchs · Champion :{' '}
                          {snap.grandChampion}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </motion.aside>

          {/* MANDATORY EXPLICIT USER CONFIRMATION DIALOG BEFORE ANY GOOGLE SHEETS MUTATION */}
          <AnimatePresence>
            {pendingMutation && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4"
                onClick={(e) => {
                  e.stopPropagation();
                  setPendingMutation(null);
                }}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="confirm-sheets-title"
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.94, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="max-w-md w-full clip-kickoff bg-[#161C30] border-2 border-[#FF4D2A] p-6 flex flex-col gap-4 text-[#F4F2EC] shadow-2xl"
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                    CONFIRMATION REQUISE · GOOGLE SHEETS
                  </span>
                  <h3
                    id="confirm-sheets-title"
                    className="font-athletic uppercase text-2xl font-extrabold leading-tight"
                  >
                    {pendingMutation.title}
                  </h3>
                  <p className="font-body text-xs text-[#D8E0F0] leading-relaxed">
                    {pendingMutation.description}
                  </p>
                  <ul className="bg-[#0E1220] border border-[#F4F2EC]/12 p-3 flex flex-col gap-1.5 font-mono text-[11px] text-[#C8E6FF]">
                    {pendingMutation.details.map((line) => (
                      <li key={line}>• {line}</li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setPendingMutation(null)}
                      className="px-4 py-2 clip-kickoff-sm bg-[#0E1220] border border-[#F4F2EC]/20 font-mono text-xs font-bold text-[#C7D0E2] hover:text-white cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={async () => {
                        const action = pendingMutation;
                        setPendingMutation(null);
                        await action.onConfirm();
                      }}
                      className="px-4 py-2 clip-kickoff-sm bg-[#FF4D2A] hover:bg-[#FF6142] font-athletic uppercase text-sm font-extrabold text-[#F4F2EC] cursor-pointer"
                    >
                      Confirmer l&apos;écriture
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
