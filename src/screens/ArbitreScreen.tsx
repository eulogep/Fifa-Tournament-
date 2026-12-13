import React, { useEffect, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';

const REF_TAGS = ['Prolongations', 'TAB', 'Carton rouge', 'Clean sheet', 'But décisif'];

export function ArbitreScreen() {
  const {
    state,
    getPlayerClub,
    adjustMatchScore,
    setMatchStatus,
    updateMatchNote,
    toggleMatchValidated,
    setActiveRefMatchId,
    setRefTimerSeconds,
    togglePlayerPresence,
    markAllPlayersPresent,
    setActiveScreen,
    showToast,
  } = useTournament();

  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRefTimerSeconds((prev) => {
        if (prev <= 1) {
          setRunning(false);
          showToast('Coup de sifflet final !');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, setRefTimerSeconds, showToast]);

  const activeMatch =
    state.matches.find((m) => m.id === state.activeRefMatchId) ?? state.matches[0];
  const homePlayer = state.players.find((p) => p.id === activeMatch.homePlayerId);
  const awayPlayer = state.players.find((p) => p.id === activeMatch.awayPlayerId);
  const homeClub = homePlayer ? getPlayerClub(homePlayer.id) : undefined;
  const awayClub = awayPlayer ? getPlayerClub(awayPlayer.id) : undefined;

  const presentCount = state.players.filter((p) => p.present).length;
  const minutes = String(Math.floor(state.refTimerSeconds / 60)).padStart(2, '0');
  const seconds = String(state.refTimerSeconds % 60).padStart(2, '0');

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Console Arbitre" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#1E9E5A] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            RÔLE ARBITRE · TERRAIN &amp; POINTAGE
          </span>
          <button
            type="button"
            onClick={() => setActiveScreen('roles')}
            className="font-mono text-xs text-[#9AA6B8] hover:text-[#E8B931]"
          >
            Portail des rôles →
          </button>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Arbitrage live &amp; Pointage
        </h1>
      </section>

      {/* Live Match Timer & Score Control */}
      <section
        aria-label="Chrono et score du match"
        className="bg-[#121720] text-[#F4F6F9] rounded-xl p-5 border border-[#E8B931]/40 shadow-xl flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <select
            aria-label="Sélectionner le match arbitré"
            value={activeMatch.id}
            onChange={(e) => setActiveRefMatchId(e.target.value)}
            className="bg-[#0A0D12] border border-[#252E3D] rounded px-3 py-2 font-mono text-xs font-semibold text-[#E8B931] focus:border-[#E8B931] focus:outline-none"
          >
            {state.matches.map((m) => {
              const hp = state.players.find((p) => p.id === m.homePlayerId);
              const ap = state.players.find((p) => p.id === m.awayPlayerId);
              return (
                <option key={m.id} value={m.id}>
                  {m.group} · {hp?.shortName} vs {ap?.shortName} ({m.status})
                </option>
              );
            })}
          </select>

          <div className="flex items-center gap-3">
            <span className="font-mono text-3xl font-extrabold text-[#F4F6F9] tabular-nums bg-[#0A0D12] border border-[#252E3D] px-3.5 py-1 rounded">
              {minutes}:{seconds}
            </span>
            <button
              type="button"
              onClick={() => {
                setMatchStatus(activeMatch.id, 'Terminé');
                if (!activeMatch.validated) toggleMatchValidated(activeMatch.id);
              }}
              className="px-3 py-2 rounded bg-[#1E9E5A] text-[#0A0D12] font-label text-xs font-bold whitespace-nowrap"
            >
              Siffler &amp; Valider
            </button>
          </div>
        </div>

        {/* Scoreboard with full Home & Away controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 bg-[#0A0D12] border border-[#252E3D] rounded-lg p-4">
          <div className="flex items-center justify-between md:flex-col md:items-start gap-2">
            <div className="flex items-center gap-2.5">
              <FootballJerseyCrest clubId={homeClub?.id} size={40} />
              <div className="flex flex-col">
                <span className="font-athletic uppercase text-2xl font-extrabold text-white leading-none">
                  {homePlayer?.shortName}
                </span>
                <span className="font-mono text-xs text-[#E8B931]">{homeClub?.name ?? 'Club'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Retirer un but à ${homePlayer?.shortName}`}
                onClick={() => adjustMatchScore(activeMatch.id, 'H', -1)}
                className="w-8 h-8 rounded bg-[#121720] border border-[#252E3D] font-mono text-base"
              >
                -
              </button>
              <button
                type="button"
                aria-label={`Ajouter un but à ${homePlayer?.shortName}`}
                onClick={() => adjustMatchScore(activeMatch.id, 'H', 1)}
                className="w-8 h-8 rounded bg-[#E8B931] text-[#0A0D12] font-mono font-bold text-base"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-1">
            <span className="font-mono text-4xl font-extrabold text-[#E8B931] tabular-nums">
              {activeMatch.scoreH} - {activeMatch.scoreA}
            </span>
            <span className="font-mono text-[11px] uppercase text-[#9AA6B8]">
              {activeMatch.status} {activeMatch.validated ? '· Validé ✓' : ''}
            </span>
          </div>

          <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
            <div className="flex items-center gap-2.5 md:flex-row-reverse">
              <FootballJerseyCrest clubId={awayClub?.id} size={40} />
              <div className="flex flex-col md:items-end">
                <span className="font-athletic uppercase text-2xl font-extrabold text-white leading-none">
                  {awayPlayer?.shortName}
                </span>
                <span className="font-mono text-xs text-[#E8B931]">{awayClub?.name ?? 'Club'}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Retirer un but à ${awayPlayer?.shortName}`}
                onClick={() => adjustMatchScore(activeMatch.id, 'A', -1)}
                className="w-8 h-8 rounded bg-[#121720] border border-[#252E3D] font-mono text-base"
              >
                -
              </button>
              <button
                type="button"
                aria-label={`Ajouter un but à ${awayPlayer?.shortName}`}
                onClick={() => adjustMatchScore(activeMatch.id, 'A', 1)}
                className="w-8 h-8 rounded bg-[#E8B931] text-[#0A0D12] font-mono font-bold text-base"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Referee Quick Note Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {REF_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() =>
                updateMatchNote(
                  activeMatch.id,
                  activeMatch.note ? `${activeMatch.note} · ${tag}` : tag,
                )
              }
              className="px-2.5 py-1 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] font-mono text-[11px] text-[#C8D1DF]"
            >
              + {tag}
            </button>
          ))}
        </div>

        {/* Timer Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (!running && activeMatch.status === 'À venir') {
                setMatchStatus(activeMatch.id, 'En direct');
              }
              setRunning((r) => !r);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E8B931] text-[#0A0D12] px-4 py-2.5 clip-angle-60 font-bold hover:bg-[#F5CA4C] transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {running ? 'pause' : 'play_arrow'}
            </span>
            <span className="font-label text-sm font-bold">
              {running ? 'Pause chrono' : state.refTimerSeconds < 360 ? 'Reprendre' : 'Coup d’envoi (6:00)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRefTimerSeconds(360);
            }}
            className="inline-flex items-center justify-center gap-1.5 bg-[#0A0D12] text-[#F4F6F9] px-3.5 py-2.5 rounded border border-[#252E3D] hover:border-[#E8B931] text-xs font-mono"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              restart_alt
            </span>
            <span>6:00</span>
          </button>
        </div>
      </section>

      {/* Resident Check-In List */}
      <section
        aria-label="Pointage des arrivées"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Pointage des 8 résidents
            </h2>
            <span className="font-mono text-xs text-[#3EE089] tabular-nums">
              {presentCount}/8 présents en Salle B2
            </span>
          </div>
          <button
            type="button"
            onClick={markAllPlayersPresent}
            className="px-3 py-1.5 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#3EE089] font-mono text-xs text-[#F4F6F9]"
          >
            Tout pointer présent
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {state.players.map((p) => {
            const club = getPlayerClub(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePlayerPresence(p.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-lg border text-left transition-colors ${
                  p.present
                    ? 'bg-[#0A0D12] border-[#1E9E5A]/45'
                    : 'bg-[#0A0D12] border-dashed border-[#252E3D] hover:border-[#E8B931]'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-label text-sm font-semibold text-[#F4F6F9]">
                    {p.shortName} · Ch. {p.room}
                  </span>
                  <span className="font-mono text-[11px] text-[#9AA6B8]">
                    {club?.name ?? 'Club libre'} · Poule {p.poule}
                  </span>
                </div>
                <span
                  className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded shrink-0 ${
                    p.present
                      ? 'bg-[#1E9E5A]/20 text-[#3EE089]'
                      : 'bg-[#1A212E] text-[#9AA6B8]'
                  }`}
                >
                  {p.present ? 'Présent ✓' : 'En attente'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
