import React, { useEffect, useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function ArbitreScreen() {
  const {
    state,
    getPlayerClub,
    adjustMatchScore,
    setActiveRefMatchId,
    setRefTimerSeconds,
    togglePlayerPresence,
    showToast,
  } = useTournament();

  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRefTimerSeconds((prev) => {
        if (prev <= 1) {
          setRunning(false);
          showToast('Fin de la mi-temps !');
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
      <section aria-label="Console Arbitre" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full">
            Console Arbitre
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            Salle B2 · 6 min
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Arbitrage &amp; Pointage
        </h1>
      </section>

      {/* Live Match Timer & Score Control */}
      <section
        aria-label="Chrono et score du match"
        className="bg-light-inverse-surface text-light-inverse-on-surface rounded-md p-4 border border-light-outline-variant shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <select
            aria-label="Sélectionner le match arbitré"
            value={activeMatch.id}
            onChange={(e) => setActiveRefMatchId(e.target.value)}
            className="bg-light-surface-container-lowest/10 border border-light-outline-variant/30 rounded px-2.5 py-1 font-label text-[12px] font-semibold text-light-inverse-primary focus:outline-none"
          >
            {state.matches.map((m) => {
              const hp = state.players.find((p) => p.id === m.homePlayerId);
              const ap = state.players.find((p) => p.id === m.awayPlayerId);
              return (
                <option key={m.id} value={m.id} className="text-light-on-surface">
                  {m.group} · {hp?.shortName} vs {ap?.shortName}
                </option>
              );
            })}
          </select>
          <span className="font-mono text-[22px] leading-[28px] font-bold text-light-inverse-on-surface tabular-nums">
            {minutes}:{seconds}
          </span>
        </div>

        <div className="grid grid-cols-3 items-center gap-2 bg-light-surface-container-lowest/10 border border-light-outline-variant/30 rounded p-3">
          <div className="flex flex-col items-start gap-0.5">
            <span className="font-label text-[14px] font-semibold text-light-inverse-on-surface">
              {homePlayer?.shortName}
            </span>
            <span className="font-body text-[13px] font-medium text-light-inverse-primary">
              {homeClub?.name ?? 'Club'}
            </span>
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <button
              type="button"
              aria-label={`Retirer un but à ${homePlayer?.shortName}`}
              onClick={() => adjustMatchScore(activeMatch.id, 'H', -1)}
              className="w-7 h-7 rounded bg-light-surface-container-lowest/15 text-light-inverse-on-surface font-mono"
            >
              -
            </button>
            <span className="font-mono text-[18px] font-bold text-light-inverse-on-surface tabular-nums px-1">
              {activeMatch.scoreH} - {activeMatch.scoreA}
            </span>
            <button
              type="button"
              aria-label={`Ajouter un but à ${homePlayer?.shortName}`}
              onClick={() => adjustMatchScore(activeMatch.id, 'H', 1)}
              className="w-7 h-7 rounded bg-light-primary text-light-on-primary font-mono"
            >
              +
            </button>
          </div>

          <div className="flex flex-col items-end gap-0.5 text-right">
            <span className="font-label text-[14px] font-semibold text-light-inverse-on-surface">
              {awayPlayer?.shortName}
            </span>
            <span className="font-body text-[13px] font-medium text-light-inverse-primary">
              {awayClub?.name ?? 'Club'}
            </span>
          </div>
        </div>

        {/* Timer Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-light-primary text-light-on-primary px-3 py-2 rounded border border-light-primary transition-colors hover:bg-light-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {running ? 'pause' : 'play_arrow'}
            </span>
            <span className="font-label text-[14px] font-semibold">
              {running ? 'Pause' : state.refTimerSeconds < 360 ? 'Reprendre' : 'Démarrer'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => adjustMatchScore(activeMatch.id, 'A', 1)}
            className="inline-flex items-center justify-center gap-1 bg-light-surface-container-lowest text-light-on-surface px-3 py-2 rounded border border-light-outline-variant hover:bg-light-surface-container-low whitespace-nowrap"
          >
            <span className="font-label text-[14px] font-semibold">
              +1 {awayPlayer?.shortName}
            </span>
          </button>

          <button
            type="button"
            aria-label="Réinitialiser le chrono"
            onClick={() => {
              setRunning(false);
              setRefTimerSeconds(360);
            }}
            className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              restart_alt
            </span>
          </button>
        </div>
      </section>

      {/* Resident Check-In List */}
      <section
        aria-label="Pointage des arrivées"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
            Pointage des joueurs
          </h2>
          <span className="font-mono text-[13px] font-semibold text-success tabular-nums">
            {presentCount}/8 présents
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {state.players.map((p) => {
            const club = getPlayerClub(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePlayerPresence(p.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded border text-left transition-colors ${
                  p.present
                    ? 'bg-light-surface-container-low border-light-outline-variant'
                    : 'bg-light-surface-container-lowest border-dashed border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    {p.shortName} · Ch. {p.room}
                  </span>
                  <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                    {club?.name ?? 'Club libre'}
                  </span>
                </div>
                <span
                  className={`font-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                    p.present
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  {p.present ? 'Présent' : 'En attente'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
