import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function OrganisateurScreen() {
  const {
    state,
    adjustMatchScore,
    updateMatchNote,
    toggleMatchValidated,
    setPouleWinner,
    publishChampion,
    setPhase,
    announceOnTV,
    showToast,
  } = useTournament();

  const [champDraft, setChampDraft] = useState(state.grandChampion);
  const managedMatches = state.matches.slice(0, 3);
  const validatedCount = managedMatches.filter((m) => m.validated).length;

  const copyWhatsAppRecap = () => {
    const recap = `RESIDENCE CUP · Phase ${state.phase}\nPoule A : ${state.pouleAWinner}\nPoule B : ${state.pouleBWinner}\nChampion : ${state.grandChampion}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(recap).catch(() => {});
    }
    showToast('Récapitulatif copié pour le groupe WhatsApp');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Espace Organisateur" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full">
            Rôle Organisateur
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            Salle B2 · Live
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Pilotage du tournoi
        </h1>
      </section>

      {/* Quick KPIs */}
      <section aria-label="Indicateurs du tournoi" className="grid grid-cols-3 gap-2 items-stretch">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-0.5">
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Joueurs</span>
          <span className="font-mono text-[18px] font-bold text-light-primary tabular-nums">8/8</span>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-0.5">
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Validés</span>
          <span className="font-mono text-[18px] font-bold text-success tabular-nums">
            {validatedCount}/{managedMatches.length}
          </span>
        </div>
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-0.5">
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Phase</span>
          <span className="font-mono text-[18px] font-bold text-light-on-surface">{state.phase}</span>
        </div>
      </section>

      {/* Manage & Annotate Scores */}
      <section
        aria-label="Gérer et annoter les scores"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
            Gérer &amp; annoter les scores
          </h2>
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Direct</span>
        </div>

        <div className="flex flex-col gap-3">
          {managedMatches.map((m) => {
            const hp = state.players.find((p) => p.id === m.homePlayerId);
            const ap = state.players.find((p) => p.id === m.awayPlayerId);
            return (
              <div
                key={m.id}
                className="bg-light-surface-container-low border border-light-outline-variant rounded p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      {hp?.shortName} vs {ap?.shortName}
                    </span>
                    <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                      {m.group}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Retirer but domicile"
                      onClick={() => adjustMatchScore(m.id, 'H', -1)}
                      className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono"
                    >
                      -
                    </button>
                    <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums px-1.5">
                      {m.scoreH} - {m.scoreA}
                    </span>
                    <button
                      type="button"
                      aria-label="Ajouter but domicile"
                      onClick={() => adjustMatchScore(m.id, 'H', 1)}
                      className="w-7 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label="Ajouter but extérieur"
                      onClick={() => adjustMatchScore(m.id, 'A', 1)}
                      className="px-2 h-7 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[12px]"
                    >
                      +Ext
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={m.note}
                    onChange={(e) => updateMatchNote(m.id, e.target.value)}
                    placeholder="Annotation (ex. Prolongations, TAB...)"
                    className="flex-1 bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-2.5 py-1.5 text-[13px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => toggleMatchValidated(m.id)}
                    className={`px-3 py-1.5 rounded border shrink-0 ${
                      m.validated
                        ? 'bg-success-container text-on-success-container border-success-container'
                        : 'bg-light-primary text-light-on-primary border-light-primary'
                    }`}
                  >
                    <span className="font-label text-[11px] font-semibold">
                      {m.validated ? 'Validé' : 'Valider'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Designate Winners */}
      <section
        aria-label="Noms des gagnants"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">Noms des gagnants</h2>
          <span className="font-label text-[11px] font-semibold text-light-secondary">Tableau officiel</span>
        </div>

        <div className="flex flex-col gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Vainqueur Poule A
            </span>
            <select
              value={state.pouleAWinner}
              onChange={(e) => setPouleWinner('A', e.target.value)}
              className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="Toi · Ch. 204 (Real)">Toi · Ch. 204 (Real Madrid)</option>
              <option value="Inès · Ch. 308 (PSG)">Inès · Ch. 308 (PSG)</option>
              <option value="Chloé · Ch. 104 (Liv.)">Chloé · Ch. 104 (Liverpool)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Vainqueur Poule B
            </span>
            <select
              value={state.pouleBWinner}
              onChange={(e) => setPouleWinner('B', e.target.value)}
              className="bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="Lucas · Ch. 112 (City)">Lucas · Ch. 112 (Man. City)</option>
              <option value="Mehdi · Ch. 215 (Barça)">Mehdi · Ch. 215 (FC Barcelone)</option>
              <option value="Yanis · Ch. 319 (Bayern)">Yanis · Ch. 319 (Bayern)</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Grand Champion Édition #1
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Ex. Toi · Ch. 204"
                value={champDraft}
                onChange={(e) => setChampDraft(e.target.value)}
                className="flex-1 bg-light-surface text-light-on-surface border border-light-outline-variant rounded px-3 py-2 text-[14px] focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <button
                type="button"
                onClick={() => publishChampion(champDraft)}
                className="bg-light-primary text-light-on-primary px-3 py-2 rounded border border-light-primary hover:bg-light-primary-container shrink-0"
              >
                <span className="font-label text-[11px] font-semibold">Publier</span>
              </button>
            </div>
          </label>
        </div>
      </section>

      {/* Organizer Shortcuts */}
      <section
        aria-label="Raccourcis organisateur"
        className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-2"
      >
        <h2 className="font-title text-[16px] font-semibold text-light-on-surface">Actions rapides</h2>

        <button
          type="button"
          onClick={() => announceOnTV('Prochain match : Chloé vs Sami en Salle B2')}
          className="w-full inline-flex items-center justify-between bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 hover:border-light-primary transition-colors"
        >
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Appeler le prochain match sur la TV
          </span>
          <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
            campaign
          </span>
        </button>

        <button
          type="button"
          onClick={() => setPhase(state.phase === 'Poules' ? 'Demies' : 'Finale')}
          className="w-full inline-flex items-center justify-between bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 hover:border-light-primary transition-colors"
        >
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            {state.phase === 'Poules' ? 'Passer aux demi-finales' : 'Passer à la Grande Finale'}
          </span>
          <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
            fast_forward
          </span>
        </button>

        <button
          type="button"
          onClick={copyWhatsAppRecap}
          className="w-full inline-flex items-center justify-between bg-light-surface-container-lowest border border-light-outline-variant rounded px-3 py-2.5 hover:border-light-primary transition-colors"
        >
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Copier le récap WhatsApp
          </span>
          <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
            content_copy
          </span>
        </button>
      </section>
    </div>
  );
}
