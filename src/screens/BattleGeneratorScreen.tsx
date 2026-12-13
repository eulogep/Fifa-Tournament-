import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';
import { RESET_IMAGES } from '../data/creativeResetData';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';
import { computeHeadToHead } from '../utils/smartOrganizerLogic';

export function BattleGeneratorScreen() {
  const {
    state,
    getPlayerClub,
    showToast,
    proposeRematch,
    acceptRematch,
    triggerPlayerWalkout,
    setActiveScreen,
  } = useTournament();

  const [selectedMatchId, setSelectedMatchId] = useState(state.matches[0]?.id ?? 'm1');
  const [rivalAId, setRivalAId] = useState(state.players[0]?.id ?? 'toi');
  const [rivalBId, setRivalBId] = useState(state.players[2]?.id ?? 'ines');

  const m = state.matches.find((x) => x.id === selectedMatchId) ?? state.matches[0];
  const p1 = state.players.find((p) => p.id === m.homePlayerId);
  const p2 = state.players.find((p) => p.id === m.awayPlayerId);
  const c1 = p1 ? getPlayerClub(p1.id) : undefined;
  const c2 = p2 ? getPlayerClub(p2.id) : undefined;

  const rivalA = state.players.find((p) => p.id === rivalAId) ?? state.players[0];
  const rivalB = state.players.find((p) => p.id === rivalBId) ?? state.players[1];
  const h2h = useMemo(
    () =>
      computeHeadToHead(
        rivalA.id,
        rivalB.id,
        state.matches,
        rivalA.shortName,
        rivalB.shortName,
      ),
    [rivalA.id, rivalB.id, state.matches, rivalA.shortName, rivalB.shortName],
  );

  const handleSelectMatch = (matchId: string) => {
    setSelectedMatchId(matchId);
    const chosen = state.matches.find((x) => x.id === matchId);
    if (chosen) {
      setRivalAId(chosen.homePlayerId);
      setRivalBId(chosen.awayPlayerId);
    }
  };

  const handleCopy = () => {
    const text = `VOLÉE 94 #${state.editionNumber ?? 1} · ${m.group} (${m.scheduledTime} · Salle B2) : ${p1?.shortName} (${c1?.name}) VS ${p2?.shortName} (${c2?.name})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast('Visuel copié dans le presse-papiers');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Générateur d'affiches et Rivalités" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            04 · RIVALRY SYSTEM & BATTLE GENERATOR
          </span>
          <span className="font-mono text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
            VOLÉE 94 · Éd. #{state.editionNumber ?? 1}
          </span>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-light-on-surface text-balance">
          Affiche VS & Historique des rivalités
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
            alt="Tunnel nocturne VOLÉE 94"
            className="w-full h-40 md:h-48 object-cover"
            fallbackTitle="Jour de Match · VOLÉE 94"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D12] via-[#0A0D12]/65 to-[#0A0D12]/25 flex flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
                {m.group}
              </span>
              <span className="font-mono text-[12px] font-semibold bg-[#0A0D12]/85 border border-[#252E3D] text-[#F4F6F9] px-2.5 py-0.5 rounded tabular-nums">
                {m.scheduledTime} · {m.consoleStation ?? 'PS5 #1'}
              </span>
            </div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#E8B931]">
              JOUR DE MATCH · VOLÉE 94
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

          <div className="border-t border-dashed border-[#252E3D] pt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-[13px] font-medium text-[#C8D1DF]">
              {m.h2h}
            </span>
            <button
              type="button"
              onClick={() => {
                triggerPlayerWalkout(m.id);
                setActiveScreen('tv');
              }}
              className="font-mono text-[11px] font-bold uppercase px-2.5 py-1 rounded bg-[#E8B931] text-[#0A0D12] hover:bg-[#F5CA4C]"
            >
              Lancer Walkout TV →
            </button>
          </div>
        </div>
      </article>

      {/* Match Selector Controls */}
      <section
        aria-label="Choisir l'affiche"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-3"
      >
        <h2 className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9]">
          Choisir un match pour l’affiche
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {state.matches.map((item) => {
            const hp = state.players.find((p) => p.id === item.homePlayerId);
            const ap = state.players.find((p) => p.id === item.awayPlayerId);
            const active = item.id === m.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectMatch(item.id)}
                className={`px-3 py-1.5 rounded-md border transition-colors whitespace-nowrap font-mono text-[11px] font-semibold ${
                  active
                    ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                    : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D] hover:border-[#E8B931]'
                }`}
              >
                {item.group} · {hp?.shortName} vs {ap?.shortName}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => showToast('Affiche envoyée sur WhatsApp !')}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E8B931] text-[#0A0D12] px-3 py-2.5 clip-angle-60 font-bold text-xs hover:bg-[#F5CA4C] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
            <span>Partager WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 bg-[#0A0D12] text-[#F4F6F9] px-3 py-2.5 rounded border border-[#252E3D] hover:border-[#E8B931] text-xs font-semibold whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              content_copy
            </span>
            <span>Copier</span>
          </button>
        </div>
      </section>

      {/* 04 — Rivalry System (Head-to-head + Friendly Rematch) */}
      <section
        aria-label="Rivalry System — Historique des confrontations"
        className="bg-[#121720] border border-[#E8B931]/35 rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
              04 · RIVALRY SYSTEM
            </span>
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Face-à-face & Revanche amicale
            </h2>
          </div>
          <button
            type="button"
            onClick={() => proposeRematch(rivalA.id, rivalB.id)}
            disabled={rivalA.id === rivalB.id}
            className="px-4 py-2 bg-[#1E9E5A] text-[#0A0D12] clip-angle-60 font-bold text-xs hover:bg-[#3EE089] disabled:opacity-40 transition-colors self-start sm:self-auto"
          >
            Proposer une revanche amicale
          </button>
        </div>

        {/* Two player selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Joueur A</span>
            <select
              value={rivalA.id}
              onChange={(e) => setRivalAId(e.target.value)}
              className="bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-sm text-[#F4F6F9]"
            >
              {state.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName} ({p.pseudo} · Ch. {p.room})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Joueur B</span>
            <select
              value={rivalB.id}
              onChange={(e) => setRivalBId(e.target.value)}
              className="bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-sm text-[#F4F6F9]"
            >
              {state.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortName} ({p.pseudo} · Ch. {p.room})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Head-to-head KPIs */}
        <div className="rounded-lg bg-[#0A0D12] border border-[#252E3D] p-4 flex flex-col gap-3">
          <p className="font-mono text-xs font-bold text-[#E8B931]">{h2h.headline}</p>
          <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
            <div className="bg-[#121720] rounded p-2.5 border border-[#252E3D]">
              <p className="text-xl font-extrabold text-[#F4F6F9]">{h2h.p1Wins}</p>
              <p className="text-[10px] text-[#9AA6B8]">VICTOIRES {rivalA.shortName.toUpperCase()}</p>
            </div>
            <div className="bg-[#121720] rounded p-2.5 border border-[#252E3D]">
              <p className="text-xl font-extrabold text-[#E8B931]">{h2h.draws}</p>
              <p className="text-[10px] text-[#9AA6B8]">NULS ({h2h.p1Goals}–{h2h.p2Goals} BUTS)</p>
            </div>
            <div className="bg-[#121720] rounded p-2.5 border border-[#252E3D]">
              <p className="text-xl font-extrabold text-[#F4F6F9]">{h2h.p2Wins}</p>
              <p className="text-[10px] text-[#9AA6B8]">VICTOIRES {rivalB.shortName.toUpperCase()}</p>
            </div>
          </div>

          {h2h.history.length > 0 ? (
            <ul className="flex flex-col gap-1.5 pt-1">
              {h2h.history.map((item) => (
                <li
                  key={item.matchId}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#C8D1DF] bg-[#121720] rounded px-3 py-2 border border-[#252E3D]"
                >
                  <span>
                    {item.group} : {rivalA.shortName} {item.scoreP1}–{item.scoreP2} {rivalB.shortName}
                  </span>
                  <span className="text-[10px] text-[#9AA6B8]">
                    {item.status}{item.note ? ` · ${item.note}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-xs text-[#9AA6B8]">
              Aucune rencontre officielle enregistrée entre {rivalA.shortName} et {rivalB.shortName} pour cette édition — lance une revanche amicale !
            </p>
          )}
        </div>

        {/* Active Friendly Rematches */}
        <div className="flex flex-col gap-2">
          <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#9AA6B8]">
            Revanches amicales enregistrées ({(state.rematches ?? []).length})
          </h3>
          {(state.rematches ?? []).length === 0 ? (
            <p className="font-body text-xs text-[#9AA6B8]">Aucune revanche amicale en cours.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {(state.rematches ?? []).map((rem) => {
                const a = state.players.find((p) => p.id === rem.challengerId)?.shortName ?? 'Joueur';
                const b = state.players.find((p) => p.id === rem.opponentId)?.shortName ?? 'Joueur';
                return (
                  <div
                    key={rem.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2"
                  >
                    <span className="font-body text-xs text-[#F4F6F9]">
                      <strong>{a}</strong> vs <strong>{b}</strong> · proposée à {rem.createdAt}
                    </span>
                    {rem.status === 'Proposée' ? (
                      <button
                        type="button"
                        onClick={() => acceptRematch(rem.id)}
                        className="px-2.5 py-1 rounded bg-[#1E9E5A] text-[#0A0D12] font-mono text-[11px] font-bold hover:bg-[#3EE089]"
                      >
                        Accepter
                      </button>
                    ) : (
                      <span className="font-mono text-[11px] font-bold text-[#3EE089]">Acceptée ✓</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
