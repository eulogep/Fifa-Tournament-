import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';

export function TirageScreen() {
  const {
    state,
    getPlayerClub,
    drawNextPlayer,
    drawAllPlayers,
    resetDraw,
    toggleSeparation,
  } = useTournament();

  const drawnPlayers = state.players.slice(0, state.drawnCount);
  const pouleA = drawnPlayers.filter((p) => p.poule === 'A');
  const pouleB = drawnPlayers.filter((p) => p.poule === 'B');
  const lastDrawn = drawnPlayers[drawnPlayers.length - 1] ?? null;
  const lastClub = lastDrawn ? getPlayerClub(lastDrawn.id) : undefined;
  const isComplete = state.drawnCount >= state.players.length;

  const renderSlots = (items: typeof drawnPlayers) =>
    Array.from({ length: 4 }, (_, i) => {
      const entry = items[i];
      if (!entry) {
        return (
          <div
            key={`empty-${i}`}
            className="flex items-center justify-between gap-2 border border-dashed border-[#252E3D] rounded-lg px-3.5 py-2.5"
          >
            <span className="font-mono text-xs text-[#9AA6B8]">Emplacement #{i + 1}</span>
            <span className="font-mono text-[11px] text-[#526075]">En attente</span>
          </div>
        );
      }
      const club = getPlayerClub(entry.id);
      return (
        <div
          key={entry.id}
          className="animate-reveal flex items-center justify-between gap-3 bg-[#161C27] border border-[#252E3D] rounded-lg px-3.5 py-2.5"
        >
          <div className="flex items-center gap-3 min-w-0">
            <FootballJerseyCrest clubId={club?.id} size={34} />
            <div className="flex flex-col min-w-0">
              <span className="font-label text-sm font-bold text-[#F4F6F9] truncate">
                {entry.pseudo} · Ch. {entry.room}
              </span>
              <span className="font-body text-xs text-[#9AA6B8] truncate">
                {club?.name ?? 'Club libre'}
              </span>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-[#E8B931] shrink-0">
            {club?.countryCode ?? '--'}
          </span>
        </div>
      );
    });

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="En-tête du tirage" className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#E8B931]">
            CÉRÉMONIE EN DIRECT · SALLE B2 · {state.drawnCount} / 8 RÉVÉLÉS
          </p>
          <h1 className="font-athletic uppercase text-4xl font-extrabold tracking-tight text-[#F4F6F9] mt-0.5">
            Tirage au sort des poules
          </h1>
        </div>
        <button
          type="button"
          aria-pressed={state.separationEnabled}
          onClick={toggleSeparation}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
            state.separationEnabled
              ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
              : 'bg-[#121720] text-[#9AA6B8] border-[#252E3D]'
          }`}
        >
          Séparation voisins : {state.separationEnabled ? 'Activée' : 'Désactivée'}
        </button>
      </section>

      {/* TUNNEL 90' Reveal Stage */}
      <section
        aria-label="Scène de révélation"
        className="bg-[#0D1118] border border-[#E8B931]/40 rounded-2xl p-6 pitch-grid-pattern flex flex-col gap-5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 text-xs font-mono">
          <span className="text-[#E8B931]">
            {lastDrawn ? 'DERNIÈRE RÉVÉLATION' : 'PRÊT POUR LE COUP D’ENVOI'}
          </span>
          <span className="text-[#F4F6F9] font-bold">
            {lastDrawn ? `AFFECTÉ EN POULE ${lastDrawn.poule}` : 'EN ATTENTE'}
          </span>
        </div>

        <div
          key={lastDrawn?.id ?? 'empty'}
          className="animate-reveal bg-[#121720]/95 border border-[#252E3D] rounded-xl p-5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4 min-w-0">
            <FootballJerseyCrest clubId={lastClub?.id} size={60} />
            <div className="flex flex-col min-w-0">
              <span className="font-athletic uppercase text-3xl font-extrabold text-[#F4F6F9] leading-none truncate">
                {lastDrawn ? lastDrawn.pseudo : 'Prêt pour le tirage'}
              </span>
              <span className="font-body text-sm text-[#9AA6B8] mt-1 truncate">
                {lastDrawn
                  ? `${lastDrawn.building} · Ch. ${lastDrawn.room} · ${lastClub?.name ?? 'Club'}`
                  : 'Clique sur Révéler le prochain joueur pour lancer la cérémonie'}
              </span>
            </div>
          </div>
          <span className="font-athletic text-4xl font-extrabold text-[#E8B931] shrink-0">
            {lastDrawn ? `P.${lastDrawn.poule}` : '--'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isComplete}
            onClick={drawNextPlayer}
            className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 bg-[#E8B931] text-[#0A0D12] px-5 py-3 clip-angle-60 font-bold text-sm hover:bg-[#F5CA4C] transition-colors disabled:opacity-40 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              casino
            </span>
            <span>{isComplete ? 'Tirage complet' : 'Révéler le prochain joueur'}</span>
          </button>

          <button
            type="button"
            disabled={isComplete}
            onClick={drawAllPlayers}
            className="px-4 py-3 rounded-lg bg-[#161C27] text-[#F4F6F9] border border-[#252E3D] hover:border-[#E8B931] text-sm font-semibold disabled:opacity-40 whitespace-nowrap"
          >
            Tout tirer
          </button>

          <button
            type="button"
            aria-label="Réinitialiser le tirage"
            onClick={resetDraw}
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-[#161C27] text-[#9AA6B8] hover:text-white border border-[#252E3D] shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              restart_alt
            </span>
          </button>
        </div>
      </section>

      {/* Poule A & Poule B Columns */}
      <section aria-label="Composition des poules" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(
          [
            { label: 'Poule A', slots: pouleA },
            { label: 'Poule B', slots: pouleB },
          ] as const
        ).map((group) => (
          <article
            key={group.label}
            className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
          >
            <header className="flex items-center justify-between border-b border-[#252E3D] pb-3">
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                {group.label}
              </h2>
              <span className="font-mono text-xs text-[#E8B931] tabular-nums">
                {group.slots.length} / 4
              </span>
            </header>
            <div className="flex flex-col gap-2">{renderSlots(group.slots)}</div>
          </article>
        ))}
      </section>
    </div>
  );
}
