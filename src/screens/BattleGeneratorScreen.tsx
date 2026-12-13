import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';
import { RESET_IMAGES } from '../data/creativeResetData';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';

export function BattleGeneratorScreen() {
  const { state, getPlayerClub, showToast } = useTournament();
  const featuredIds = ['df1', 'df2', 'm2'];
  const selectableMatches = state.matches.filter((m) => featuredIds.includes(m.id));
  const [selectedMatchId, setSelectedMatchId] = useState(selectableMatches[0]?.id ?? state.matches[0].id);

  const m = state.matches.find((x) => x.id === selectedMatchId) ?? state.matches[0];
  const p1 = state.players.find((p) => p.id === m.homePlayerId);
  const p2 = state.players.find((p) => p.id === m.awayPlayerId);
  const c1 = p1 ? getPlayerClub(p1.id) : undefined;
  const c2 = p2 ? getPlayerClub(p2.id) : undefined;

  const handleCopy = () => {
    const text = `RESIDENCE CUP · ${m.group} (${m.scheduledTime} · Salle B2) : ${p1?.shortName} (${c1?.name}) VS ${p2?.shortName} (${c2?.name})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast('Visuel copié dans le presse-papiers');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Générateur d'affiches de match" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            Battle Generator · TUNNEL 90'
          </span>
          <span className="font-mono text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
            Format WhatsApp · 0 €
          </span>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-light-on-surface text-balance">
          Affiche d’affrontement
        </h1>
      </section>

      {/* Live Matchday Poster Card */}
      <article
        aria-label="Aperçu de l'affiche du match"
        className="rounded-xl overflow-hidden border border-[#E8B931]/35 bg-[#0A0D12] text-[#F4F6F9] shadow-2xl flex flex-col"
      >
        <div className="relative">
          <ResilientImage
            src={RESET_IMAGES.tunnelHero}
            alt="Tunnel nocturne Residence Cup"
            className="w-full h-40 md:h-48 object-cover"
            fallbackTitle="Jour de Match · Residence Cup"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D12] via-[#0A0D12]/65 to-[#0A0D12]/25 flex flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
                {m.group}
              </span>
              <span className="font-mono text-[12px] font-semibold bg-[#0A0D12]/85 border border-[#252E3D] text-[#F4F6F9] px-2.5 py-0.5 rounded tabular-nums">
                {m.scheduledTime} · Salle B2
              </span>
            </div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#E8B931]">
              JOUR DE MATCH · RESIDENCE CUP
            </span>
          </div>
        </div>

        {/* Face-off Block */}
        <div className="p-5 flex flex-col gap-4 bg-[#121720]">
          <div className="grid grid-cols-3 items-center gap-2">
            <div className="flex flex-col items-start gap-1.5">
              <FootballJerseyCrest clubId={c1?.id} size={52} />
              <div className="flex flex-col items-start gap-0.5">
                <span className="font-athletic uppercase text-2xl leading-none font-extrabold text-white">
                  {p1?.shortName}
                </span>
                <span className="font-body text-xs font-medium text-[#E8B931]">
                  {c1?.name ?? 'Club'}
                </span>
                <span className="font-mono text-xs font-semibold text-[#9AA6B8] tabular-nums">
                  Ch. {p1?.room}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <span className="font-athletic uppercase text-4xl leading-none font-extrabold text-[#E8B931] tracking-wider">
                VS
              </span>
            </div>

            <div className="flex flex-col items-end gap-1.5 text-right">
              <FootballJerseyCrest clubId={c2?.id} size={52} />
              <div className="flex flex-col items-end gap-0.5">
                <span className="font-athletic uppercase text-2xl leading-none font-extrabold text-white">
                  {p2?.shortName}
                </span>
                <span className="font-body text-xs font-medium text-[#E8B931]">
                  {c2?.name ?? 'Club'}
                </span>
                <span className="font-mono text-xs font-semibold text-[#9AA6B8] tabular-nums">
                  Ch. {p2?.room}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-dashed border-light-outline-variant/40 pt-3 flex items-center justify-between gap-2">
            <span className="font-body text-[13px] font-medium text-light-inverse-on-surface">
              {m.h2h}
            </span>
            <span className="font-label text-[11px] font-semibold text-light-inverse-primary">
              {m.poule ? `Poule ${m.poule}` : 'Élimination'}
            </span>
          </div>
        </div>
      </article>

      {/* Match Selector Controls */}
      <section
        aria-label="Choisir l'affiche"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-3"
      >
        <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
          Choisir une affiche
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {selectableMatches.map((item) => {
            const hp = state.players.find((p) => p.id === item.homePlayerId);
            const ap = state.players.find((p) => p.id === item.awayPlayerId);
            const active = item.id === m.id;
            const prefix = item.id === 'df1' ? 'DF1' : item.id === 'df2' ? 'DF2' : item.group;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedMatchId(item.id)}
                className={`px-3 py-1 rounded-full border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-[11px] font-semibold">
                  {prefix} · {hp?.shortName} vs {ap?.shortName}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => showToast('Affiche envoyée sur WhatsApp !')}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-light-primary text-light-on-primary px-3 py-2.5 rounded border border-light-primary transition-colors hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
            <span className="font-label text-[14px] font-semibold">Partager WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 bg-light-surface-container-lowest text-light-on-surface px-3 py-2.5 rounded border border-light-outline-variant transition-colors hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              content_copy
            </span>
            <span className="font-label text-[14px] font-semibold">Copier</span>
          </button>
        </div>
      </section>
    </div>
  );
}
