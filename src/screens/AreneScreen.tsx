import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';
import { RESET_IMAGES } from '../data/creativeResetData';
import type { SelectionMode } from '../types/tournament';

const MODES: { id: SelectionMode; label: string }[] = [
  { id: 'unique', label: 'Équipes uniques' },
  { id: 'free', label: 'Choix libre' },
  { id: 'random', label: 'Hasard' },
  { id: 'balanced', label: 'Niveau égal' },
];

export function AreneScreen() {
  const {
    state,
    activePlayer,
    setActiveScreen,
    setSelectionMode,
    toggleClubReservation,
    resetClubSelections,
    pickRandomClub,
    showToast,
  } = useTournament();

  const reservedCount = state.clubs.filter((c) => c.ownerId !== null).length;
  const progressPct = Math.round((reservedCount / state.clubs.length) * 100);

  return (
    <div className="flex flex-col gap-8">
      {/* TUNNEL 90' Matchday Stadium Tunnel Hero */}
      <section
        aria-label="Présentation du tournoi"
        className="relative rounded-2xl overflow-hidden border border-[#252E3D] bg-[#0A0D12] shadow-2xl"
      >
        <div className="relative min-h-[360px] md:min-h-[420px] flex flex-col justify-between">
          <ResilientImage
            src={RESET_IMAGES.tunnelHero}
            alt="Tunnel de stade nocturne ouvrant sur la pelouse avec manette console"
            className="absolute inset-0 w-full h-full object-cover"
            fallbackTitle="Residence Cup · Tunnel 90'"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(10,13,18,0.96) 0%, rgba(10,13,18,0.78) 54%, rgba(10,13,18,0.28) 100%)',
            }}
          />

          <div className="relative z-10 p-6 md:p-10 max-w-2xl flex flex-col justify-center gap-4 flex-1">
            <p className="font-mono text-xs tracking-wider text-[#E8B931]">
              VENDREDI 20H30 · SALON COMMUN SALLE B2 · ENTRÉE 0 € · EA SPORTS FC 25
            </p>
            <h1 className="font-athletic uppercase text-5xl md:text-6xl leading-[0.92] font-extrabold tracking-tight text-[#F4F6F9] text-balance">
              LA NUIT FIFA DE LA RÉSIDENCE.
            </h1>
            <p className="font-body text-sm md:text-base text-[#C8D1DF] max-w-lg leading-relaxed">
              8 résidents, 2 poules sur grand écran, ta carte joueur évolutive et une récompense gardée secrète jusqu&apos;à la finale. 100 % gratuit, ouvert à tous les niveaux.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveScreen('equipes')}
                className="px-6 py-3.5 text-sm font-bold bg-[#E8B931] text-[#0A0D12] clip-angle-60 hover:bg-[#F5CA4C] transition-colors whitespace-nowrap"
              >
                Choisir mon club (0 €)
              </button>
              <button
                type="button"
                onClick={() => setActiveScreen('carte-fc')}
                className="px-5 py-3.5 text-sm font-semibold rounded-lg border border-white/25 text-[#F4F6F9] hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Ma carte joueur
              </button>
            </div>
          </div>

          {/* 4-column Factual Event Strip */}
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 border-t border-white/12 bg-[#0A0D12]/85 backdrop-blur-sm">
            {[
              { k: 'Inscription', v: '0 € · Gratuit' },
              { k: 'Format', v: '8 joueurs · 2 poules' },
              { k: 'Lieu', v: 'Salon Commun · PS5' },
              { k: 'Trophée', v: 'Récompense secrète' },
            ].map((item) => (
              <div
                key={item.k}
                className="px-5 py-3.5 border-r border-white/10 last:border-r-0"
              >
                <p className="font-mono text-[11px] text-[#9AA6B8]">{item.k}</p>
                <p className="font-label text-sm font-bold text-[#F4F6F9] mt-0.5 tabular-nums">
                  {item.v}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Access Modules (Clean unboxed metadata, zero pills) */}
      <section aria-label="Accès rapides" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setActiveScreen('tirage')}
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex items-center justify-between gap-3 text-left transition-colors hover:border-[#E8B931]"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-[#9AA6B8]">Cérémonie · {state.drawnCount}/8</span>
            <span className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Tirage en direct
            </span>
          </div>
          <span className="material-symbols-outlined text-[22px] text-[#E8B931]" aria-hidden="true">
            shuffle
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('pass')}
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex items-center justify-between gap-3 text-left transition-colors hover:border-[#E8B931]"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-[#22C55E]">
              {activePlayer.pseudo} · Actif
            </span>
            <span className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Mon Pass QR
            </span>
          </div>
          <span className="material-symbols-outlined text-[22px] text-[#E8B931]" aria-hidden="true">
            qr_code_2
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('coffre')}
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex items-center justify-between gap-3 text-left transition-colors hover:border-[#E8B931]"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-[#E8B931]">
              {state.vaultOpen ? 'Déverrouillé' : 'Secret jusqu’à 22:15'}
            </span>
            <span className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Coffre Mystère
            </span>
          </div>
          <span className="material-symbols-outlined text-[22px] text-[#E8B931]" aria-hidden="true">
            {state.vaultOpen ? 'lock_open' : 'lock'}
          </span>
        </button>
      </section>

      {/* Interactive Team Selection Arena */}
      <section aria-label="Arène de sélection des équipes" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-[#9AA6B8]">
              DRAFT CLUBS EA FC 25 · {reservedCount} / 8 VERROUILLÉS
            </p>
            <h2 className="font-athletic uppercase text-3xl font-extrabold tracking-tight text-[#F4F6F9] mt-0.5">
              Arène de sélection des équipes
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Mode de sélection">
            {MODES.map((m) => {
              const active = state.selectionMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectionMode(m.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                      : 'bg-[#121720] text-[#9AA6B8] border-[#252E3D] hover:text-[#F4F6F9]'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Progress Bar */}
        <div
          className="w-full h-1.5 bg-[#1A212E] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={8}
          aria-valuenow={reservedCount}
        >
          <div
            className="h-full bg-[#E8B931] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* 4-Column Football Club Jersey Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-stretch">
          {state.clubs.map((club) => {
            const owner = state.players.find((p) => p.id === club.ownerId);
            const isReserved = Boolean(owner);
            const isMine = club.ownerId === activePlayer.id;
            return (
              <button
                key={club.id}
                type="button"
                onClick={() => {
                  toggleClubReservation(club.id);
                  showToast(isReserved ? `${club.name} libéré` : `${club.name} réservé`);
                }}
                className={`h-full text-left border rounded-xl p-4 cursor-pointer transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-3 ${
                  isMine
                    ? 'border-[#E8B931] bg-[#1A212E] clip-angle-60'
                    : isReserved
                      ? 'border-[#252E3D] bg-[#121720]'
                      : 'border-[#252E3D] bg-[#121720] hover:border-[#E8B931]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <FootballJerseyCrest clubId={club.id} size={46} />
                  <span className="font-mono text-[11px] font-bold text-[#9AA6B8] tabular-nums">
                    {club.stars}★
                  </span>
                </div>

                <div>
                  <h3 className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9] leading-tight">
                    {club.name === 'Manchester City'
                      ? 'Man. City'
                      : club.name === 'Paris Saint-Germain'
                        ? 'PSG'
                        : club.name}
                  </h3>
                  <p className="font-mono text-[11px] mt-1 truncate">
                    {owner ? (
                      <span className={isMine ? 'text-[#E8B931] font-bold' : 'text-[#9AA6B8]'}>
                        {owner.shortName} · Ch. {owner.room}
                      </span>
                    ) : (
                      <span className="text-[#22C55E]">Disponible · {club.att} ATT</span>
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Arena Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={pickRandomClub}
            className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 bg-[#E8B931] text-[#0A0D12] px-4 py-3 clip-angle-60 font-bold text-sm hover:bg-[#F5CA4C] transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              casino
            </span>
            <span>Attribuer un club au hasard</span>
          </button>
          <button
            type="button"
            onClick={resetClubSelections}
            className="inline-flex items-center justify-center gap-2 bg-[#121720] text-[#F4F6F9] px-4 py-3 rounded-lg border border-[#252E3D] hover:border-[#E8B931] transition-colors text-sm font-semibold whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              restart_alt
            </span>
            <span>Réinitialiser</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('tv')}
            className="inline-flex items-center justify-center gap-2 bg-[#121720] text-[#9AA6B8] hover:text-[#F4F6F9] px-4 py-3 rounded-lg border border-[#252E3D] transition-colors text-sm font-semibold whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tv
            </span>
            <span>Ouvrir Grand Écran TV</span>
          </button>
        </div>
      </section>
    </div>
  );
}
