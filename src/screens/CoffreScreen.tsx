import React from 'react';
import { VAULT_CHEST_IMG, useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';

export function CoffreScreen() {
  const { state, revealClue, toggleVaultOpen, setActiveScreen } = useTournament();
  const unlockedCount = state.vaultClues.filter((c) => c.unlocked).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Vault Hero Card */}
      <section
        aria-label="Présentation du Coffre Mystère"
        className="relative rounded-md overflow-hidden border border-light-outline-variant bg-light-inverse-surface shadow-sm"
      >
        <ResilientImage
          src={VAULT_CHEST_IMG}
          alt="Coffre numérique du tournoi Residence Cup"
          className="w-full h-44 md:h-52 object-cover"
          fallbackTitle="Coffre Mystère · Finale 22:15"
          fallbackIcon="lock"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface via-light-inverse-surface/80 to-light-inverse-surface/35 flex flex-col justify-end p-4 md:p-5 gap-1.5">
          <div className="flex items-center gap-2">
            <span
              className={`font-label text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                state.vaultOpen
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-secondary text-light-on-secondary'
              }`}
            >
              {state.vaultOpen ? 'Ouvert' : 'Scellé'}
            </span>
            <span className="font-mono text-[13px] font-semibold bg-light-inverse-surface/90 text-light-inverse-on-surface px-2 py-0.5 rounded-full tabular-nums">
              Finale · 22:15
            </span>
          </div>
          <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-inverse-on-surface text-balance">
            Coffre Mystère
          </h1>
          <p className="font-body text-[13px] font-medium text-light-inverse-on-surface">
            La récompense du champion reste secrète jusqu&apos;au coup de sifflet final.
          </p>
        </div>
      </section>

      {/* Locked State: Progressive Clues */}
      {!state.vaultOpen ? (
        <section aria-label="Indices progressifs" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] font-bold text-light-on-surface">Indices débloqués</h2>
            <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
              {unlockedCount}/3
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {state.vaultClues.map((clue) =>
              clue.unlocked ? (
                <div
                  key={clue.id}
                  className="animate-reveal bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-start gap-3 text-left"
                >
                  <span className="material-symbols-outlined text-[18px] text-success shrink-0" aria-hidden="true">
                    lock_open
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      {clue.title}
                    </span>
                    <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                      {clue.copy}
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  key={clue.id}
                  type="button"
                  onClick={() => revealClue(clue.id)}
                  className="bg-light-surface-container-low border border-dashed border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-3 text-left transition-colors hover:border-light-primary"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0"
                      aria-hidden="true"
                    >
                      lock
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label text-[14px] font-semibold text-light-on-surface">
                        {clue.title}
                      </span>
                      <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                        Appuie pour prévisualiser
                      </span>
                    </div>
                  </div>
                  <span className="font-label text-[11px] font-semibold text-light-primary shrink-0">
                    Révéler
                  </span>
                </button>
              ),
            )}
          </div>
        </section>
      ) : (
        /* Unlocked Champion Reveal Panel */
        <section
          aria-label="Révélation du prix"
          className="animate-reveal bg-light-surface-container-lowest border border-light-primary rounded-xl p-5 shadow-sm flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2 font-mono text-xs">
            <span className="text-success font-bold">COFFRE DÉVERROUILLÉ</span>
            <span className="text-light-primary font-bold">CHAMPION #1</span>
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-athletic uppercase text-3xl font-extrabold text-light-on-surface">
              Révélation en direct dans le salon
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Félicitations à {state.grandChampion} ! La récompense secrète est remise en main propre en salle B2 et ton affiche Champion est prête à partager.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveScreen('champion')}
            className="inline-flex items-center justify-center gap-1.5 bg-light-surface-container-low text-light-primary px-4 py-2.5 rounded-lg border border-light-outline-variant hover:border-light-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              workspace_premium
            </span>
            <span className="font-label text-[13px] font-semibold">Voir l&apos;affiche du Champion</span>
          </button>
        </section>
      )}

      {/* Organizer Demo Toggle */}
      <section aria-label="Contrôle organisateur" className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleVaultOpen}
          className="w-full inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary transition-colors hover:bg-light-primary-container"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            key
          </span>
          <span className="font-label text-[14px] font-semibold">
            {state.vaultOpen ? 'Reverrouiller le coffre' : 'Simuler l’ouverture du coffre'}
          </span>
        </button>
      </section>
    </div>
  );
}
