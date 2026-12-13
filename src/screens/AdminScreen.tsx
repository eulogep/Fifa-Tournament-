import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { auditTournamentIntegrity } from '../utils/tournamentOpsLogic';

export function AdminScreen() {
  const {
    state,
    toggleClubsLocked,
    updatePlayerRoster,
    resetAllDemoData,
    setActiveScreen,
    showToast,
  } = useTournament();

  const [confirmReset, setConfirmReset] = useState(false);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftPseudo, setDraftPseudo] = useState('');
  const [draftRoom, setDraftRoom] = useState('');
  const [draftPoule, setDraftPoule] = useState<'A' | 'B'>('A');

  const audit = auditTournamentIntegrity(state);

  const startEditing = (playerId: string) => {
    const target = state.players.find((p) => p.id === playerId);
    if (!target) return;
    setEditingPlayerId(playerId);
    setDraftName(target.shortName);
    setDraftPseudo(target.pseudo);
    setDraftRoom(target.room);
    setDraftPoule(target.poule);
  };

  const saveEdit = () => {
    if (!editingPlayerId) return;
    updatePlayerRoster(editingPlayerId, {
      shortName: draftName.trim() || 'Joueur',
      pseudo: draftPseudo.trim() || 'Resident',
      room: draftRoom.trim() || '000',
      poule: draftPoule,
    });
    setEditingPlayerId(null);
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(state, null, 2);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(payload).catch(() => {});
    }
    showToast('Sauvegarde JSON complète copiée dans le presse-papiers');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section aria-label="Espace Administrateur" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            RÔLE ADMINISTRATEUR
          </span>
          <button
            type="button"
            onClick={() => setActiveScreen('roles')}
            className="font-mono text-xs text-[#9AA6B8] hover:text-[#E8B931] transition-colors"
          >
            Portail des rôles →
          </button>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Sécurité, Audit &amp; Effectif
        </h1>
      </section>

      {/* Integrity Audit Panel */}
      <section
        aria-label="Audit d'intégrité du tournoi"
        className="rounded-xl border border-[#252E3D] bg-[#121720] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Audit automatique d’intégrité
            </h2>
            <span className="font-body text-xs text-[#9AA6B8]">
              Contrôle en temps réel des règles 0 €, poules et scores
            </span>
          </div>
          <span
            className={`font-mono text-xs font-bold px-3 py-1 rounded ${
              audit.passed
                ? 'bg-[#1E9E5A]/20 text-[#3EE089] border border-[#1E9E5A]/40'
                : 'bg-[#E8B931]/20 text-[#E8B931] border border-[#E8B931]/40'
            }`}
          >
            {audit.passed ? 'CONFORME 5/5' : 'ATTENTION'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {audit.checks.map((c) => (
            <div
              key={c.id}
              className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3 flex items-center justify-between gap-3"
            >
              <div className="flex flex-col min-w-0">
                <span className="font-label text-xs font-semibold text-[#F4F6F9]">{c.label}</span>
                <span className="font-mono text-[11px] text-[#9AA6B8] truncate">{c.detail}</span>
              </div>
              <span
                className={`material-symbols-outlined text-[20px] shrink-0 ${
                  c.ok ? 'text-[#3EE089]' : 'text-[#E8B931]'
                }`}
                aria-hidden="true"
              >
                {c.ok ? 'check_circle' : 'warning'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Roster Management */}
      <section
        aria-label="Gestion de l'effectif résidents"
        className="rounded-xl border border-[#252E3D] bg-[#121720] p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
            Liste des 8 résidents (Édition rapide)
          </h2>
          <span className="font-mono text-xs text-[#9AA6B8]">
            Modifier nom, chambre ou poule
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {state.players.map((p) => {
            const isEditing = editingPlayerId === p.id;
            if (isEditing) {
              return (
                <div
                  key={p.id}
                  className="bg-[#0A0D12] border border-[#E8B931] rounded-lg p-3 flex flex-col gap-2"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      aria-label="Prénom"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Prénom"
                      className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-1.5 text-xs text-[#F4F6F9]"
                    />
                    <input
                      type="text"
                      aria-label="Pseudo"
                      value={draftPseudo}
                      onChange={(e) => setDraftPseudo(e.target.value)}
                      placeholder="Pseudo"
                      className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-1.5 text-xs text-[#F4F6F9]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      aria-label="Chambre"
                      value={draftRoom}
                      onChange={(e) => setDraftRoom(e.target.value)}
                      placeholder="Chambre"
                      className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-1.5 text-xs font-mono text-[#F4F6F9]"
                    />
                    <select
                      aria-label="Poule"
                      value={draftPoule}
                      onChange={(e) => setDraftPoule(e.target.value as 'A' | 'B')}
                      className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-1.5 text-xs text-[#F4F6F9]"
                    >
                      <option value="A">Poule A</option>
                      <option value="B">Poule B</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="flex-1 py-1.5 bg-[#E8B931] text-[#0A0D12] rounded text-xs font-bold"
                    >
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPlayerId(null)}
                      className="px-3 py-1.5 bg-[#1A212E] text-[#9AA6B8] rounded text-xs font-semibold"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={p.id}
                className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3 flex items-center justify-between gap-2"
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-sm font-semibold text-[#F4F6F9] truncate">
                    {p.shortName} ({p.pseudo})
                  </span>
                  <span className="font-mono text-[11px] text-[#9AA6B8]">
                    Ch. {p.room} · Poule {p.poule} · {p.present ? 'Présent' : 'Absent'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => startEditing(p.id)}
                  className="px-2.5 py-1.5 rounded bg-[#1A212E] border border-[#252E3D] hover:border-[#E8B931] text-xs font-semibold text-[#F4F6F9] shrink-0"
                >
                  Modifier
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Governance & System Actions */}
      <section
        aria-label="Actions système administrateur"
        className="rounded-xl border border-[#252E3D] bg-[#121720] p-5 flex flex-col gap-3"
      >
        <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
          Contrôles système &amp; sauvegarde
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={toggleClubsLocked}
            className="flex items-center justify-between px-4 py-3 rounded-lg bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] transition-colors"
          >
            <div className="flex flex-col text-left">
              <span className="font-label text-sm font-semibold text-[#F4F6F9]">
                {state.clubsLocked ? 'Déverrouiller les clubs FIFA' : 'Verrouiller les clubs FIFA'}
              </span>
              <span className="font-mono text-[11px] text-[#9AA6B8]">
                État actuel : {state.clubsLocked ? 'Verrouillé' : 'Ouvert aux joueurs'}
              </span>
            </div>
            <span className="material-symbols-outlined text-[#E8B931]" aria-hidden="true">
              {state.clubsLocked ? 'lock_open' : 'lock'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center justify-between px-4 py-3 rounded-lg bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] transition-colors"
          >
            <div className="flex flex-col text-left">
              <span className="font-label text-sm font-semibold text-[#F4F6F9]">
                Exporter la sauvegarde JSON
              </span>
              <span className="font-mono text-[11px] text-[#9AA6B8]">
                Scores, gagnants, sondage et propositions
              </span>
            </div>
            <span className="material-symbols-outlined text-[#E8B931]" aria-hidden="true">
              download
            </span>
          </button>
        </div>

        <div className="pt-2 border-t border-[#252E3D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-body text-xs text-[#9AA6B8]">
            Réinitialisation sécurisée (double confirmation requise)
          </span>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded bg-[#1A212E] border border-[#252E3D] hover:border-red-400 text-xs font-semibold text-[#F4F6F9]"
            >
              Réinitialiser le tournoi
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllDemoData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-500"
              >
                Confirmer le reset complet
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded bg-[#1A212E] text-[#9AA6B8] text-xs font-semibold"
              >
                Annuler
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
