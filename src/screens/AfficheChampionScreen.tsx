import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';

const FINALISTS = [
  {
    id: 'toi',
    label: 'Toi (Real)',
    winner: 'Toi · Ch. 204',
    club: 'Real Madrid · Poule A',
    record: '5V - 0D',
    score: '3 - 1',
    diff: '+11',
  },
  {
    id: 'lucas',
    label: 'Lucas (City)',
    winner: 'Lucas · Ch. 112',
    club: 'Man. City · Poule B',
    record: '4V - 1D',
    score: '2 - 1',
    diff: '+8',
  },
  {
    id: 'ines',
    label: 'Inès (PSG)',
    winner: 'Inès · Ch. 308',
    club: 'PSG · Poule A',
    record: '4V - 1D',
    score: '2 - 0',
    diff: '+7',
  },
];

export function AfficheChampionScreen() {
  const { state, showToast } = useTournament();
  const [selectedId, setSelectedId] = useState(FINALISTS[0].id);

  const champ = FINALISTS.find((f) => f.id === selectedId) ?? FINALISTS[0];
  const displayWinner = selectedId === 'toi' && state.grandChampion ? state.grandChampion : champ.winner;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Générateur d'affiche du vainqueur" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full">
            Champion Generator
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            Édition #1
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Affiche du vainqueur
        </h1>
      </section>

      {/* Champion Poster Preview */}
      <article
        aria-label="Aperçu de l'affiche"
        className="rounded-xl overflow-hidden border border-[#E8B931]/40 bg-light-inverse-surface text-light-inverse-on-surface shadow-2xl flex flex-col"
      >
        <div className="relative">
          <ResilientImage
            src="/src/assets/images/reset_poster_artwork_1797134760850.jpg"
            alt="Affiche officielle du champion Residence Cup"
            className="w-full h-56 md:h-64 object-cover"
            fallbackTitle="Champion Residence Cup"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D12] via-[#0A0D12]/65 to-[#0A0D12]/30 flex flex-col justify-between p-5">
            <div className="flex items-center justify-between gap-2 font-mono text-xs">
              <span className="text-[#E8B931] font-bold">VAINQUEUR OFFICIEL</span>
              <span className="text-white/85 tabular-nums">RESIDENCE CUP · ÉDITION #1</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-xs text-[#E8B931]">{champ.club}</span>
              <h2 className="font-athletic uppercase text-4xl md:text-5xl leading-none font-extrabold text-white">
                {displayWinner}
              </h2>
            </div>
          </div>
        </div>

        {/* Tournament Run Stats */}
        <div className="p-5 flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2 bg-[#121720] border border-[#252E3D] rounded-lg p-3">
            <div className="flex flex-col items-center">
              <span className="font-mono text-[11px] text-[#E8B931]">BILAN</span>
              <span className="font-mono text-sm font-bold text-white tabular-nums">{champ.record}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-mono text-[11px] text-[#E8B931]">FINALE</span>
              <span className="font-mono text-sm font-bold text-white tabular-nums">{champ.score}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-mono text-[11px] text-[#E8B931]">DIFF.</span>
              <span className="font-mono text-sm font-bold text-white tabular-nums">{champ.diff}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#9AA6B8]">
            <span>Récompense secrète · Remise officielle en salle B2</span>
            <span className="material-symbols-outlined text-[18px] text-[#E8B931]" aria-hidden="true">
              verified
            </span>
          </div>
        </div>
      </article>

      {/* Customize Winner Controls */}
      <section
        aria-label="Personnaliser l'affiche"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3"
      >
        <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
          Générer pour un finaliste
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {FINALISTS.map((f) => {
            const active = selectedId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(f.id)}
                className={`px-3 py-1 rounded-full border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-[11px] font-semibold">{f.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => showToast('Affiche prête pour WhatsApp !')}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary transition-colors hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              share
            </span>
            <span className="font-label text-[14px] font-semibold">Partager</span>
          </button>

          <button
            type="button"
            onClick={() => showToast('Rendu vidéo souvenir lancé')}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-light-surface-container-lowest text-light-on-surface px-3 py-2.5 rounded border border-light-outline-variant transition-colors hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              movie
            </span>
            <span className="font-label text-[14px] font-semibold">Vidéo souvenir</span>
          </button>
        </div>
      </section>
    </div>
  );
}
