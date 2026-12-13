import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function EquipesFifaScreen() {
  const { state, activePlayer, cycleActivePlayer, toggleClubReservation, showToast } = useTournament();
  const [starFilter, setStarFilter] = useState<'all' | '5' | '4.5'>('all');

  const reservedCount = state.clubs.filter((c) => c.ownerId !== null).length;
  const visibleClubs = state.clubs.filter((c) => starFilter === 'all' || c.stars === starFilter);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Sélection des équipes FIFA" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant px-2 py-0.5 rounded-full">
            Draft FIFA 25
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
            {reservedCount}/8 réservées
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Sélection des équipes FIFA
        </h1>
        <p className="font-body text-[14px] text-light-on-surface-variant">
          Compare les notes d&apos;attaque, milieu et défense puis verrouille ton club pour le tournoi.
        </p>
      </section>

      {/* Active Player Selector */}
      <section
        aria-label="Joueur actif"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Tu réserves pour
            </span>
            <span className="font-title text-[16px] font-semibold text-light-on-surface">
              {activePlayer.shortName} · Ch. {activePlayer.room}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={cycleActivePlayer}
          className="inline-flex items-center gap-1 bg-light-surface-container-low text-light-on-surface px-3 py-1.5 rounded border border-light-outline-variant transition-colors hover:bg-light-surface-container whitespace-nowrap shrink-0"
        >
          <span className="font-label text-[11px] font-semibold">Changer</span>
        </button>
      </section>

      {/* Rating Filter Chips */}
      <section aria-label="Filtres de niveau" className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all' as const, label: `Tous (${state.clubs.length})` },
          { id: '5' as const, label: '5 étoiles' },
          { id: '4.5' as const, label: '4.5 étoiles' },
        ].map((chip) => {
          const active = starFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStarFilter(chip.id)}
              className={`inline-flex items-center px-3 py-1 rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              <span className="font-label text-[11px] font-semibold">{chip.label}</span>
            </button>
          );
        })}
      </section>

      {/* Detailed Club List */}
      <section aria-label="Liste des clubs disponibles" className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visibleClubs.map((club) => {
          const owner = state.players.find((p) => p.id === club.ownerId);
          const isTaken = Boolean(owner);
          const isMine = club.ownerId === activePlayer.id;

          return (
            <article
              key={club.id}
              className={`border rounded-md p-4 shadow-sm flex flex-col justify-between gap-3 ${
                isMine
                  ? 'border-light-primary bg-light-surface-container-low'
                  : 'border-light-outline-variant bg-light-surface-container-lowest'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col">
                  <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
                    {club.name}
                  </h2>
                  <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                    {club.league} · {club.stars}★
                  </span>
                </div>
                {isTaken && owner ? (
                  <span className="font-label text-[11px] font-semibold bg-light-surface-container-high text-light-on-surface-variant px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    {owner.shortName} · Ch. {owner.room}
                  </span>
                ) : (
                  <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                    Disponible
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 bg-light-surface-container-low rounded p-2">
                <div className="flex flex-col items-center">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">ATT</span>
                  <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                    {club.att}
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">MIL</span>
                  <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                    {club.mid}
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">DEF</span>
                  <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                    {club.def}
                  </span>
                </div>
              </div>

              {isTaken && !isMine && state.selectionMode === 'unique' ? (
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center bg-light-surface-container text-light-on-surface-variant px-3 py-2 rounded border border-light-outline-variant opacity-60 cursor-not-allowed"
                >
                  <span className="font-label text-[14px] font-semibold">Indisponible</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    toggleClubReservation(club.id, activePlayer.id);
                    showToast(
                      isMine
                        ? `${club.name} libéré`
                        : `${club.name} réservé pour ${activePlayer.shortName} · Ch. ${activePlayer.room}`,
                    );
                  }}
                  className={`w-full inline-flex items-center justify-center px-3 py-2 rounded border transition-colors ${
                    isMine
                      ? 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                      : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
                  }`}
                >
                  <span className="font-label text-[14px] font-semibold">
                    {isMine ? 'Libérer ce club' : `Réserver ${club.shortName}`}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
