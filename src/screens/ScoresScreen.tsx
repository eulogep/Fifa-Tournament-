import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';

export function ScoresScreen() {
  const { state, getStandings, adjustMatchScore, showToast } = useTournament();
  const [currentPoule, setCurrentPoule] = useState<'A' | 'B'>('A');

  const standings = getStandings(currentPoule);
  const pouleMatches = state.matches.filter((m) => m.poule === currentPoule);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Phase de groupes" className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-light-secondary text-light-on-secondary px-2 py-0.5 rounded-full">
            Journée 2 en cours
          </span>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            Top 2 qualifiés
          </span>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Scores &amp; Classements
        </h1>
      </section>

      {/* Poule Switcher */}
      <div
        className="grid grid-cols-2 gap-2 bg-light-surface-container-low p-1 rounded-md border border-light-outline-variant"
        role="tablist"
        aria-label="Choix de la poule"
      >
        {(['A', 'B'] as const).map((p) => {
          const active = currentPoule === p;
          return (
            <button
              key={p}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setCurrentPoule(p)}
              className={`py-2 rounded transition-colors ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-transparent text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="font-label text-[14px] font-semibold">Poule {p}</span>
            </button>
          );
        })}
      </div>

      {/* Standings Table Card */}
      <section
        aria-label="Classement de la poule"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
            Classement Poule {currentPoule}
          </h2>
          <span className="font-label text-[11px] font-semibold text-success">1er &amp; 2e en demies</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2 pl-4 pr-1 font-label text-[11px] font-semibold text-light-on-surface-variant">
                  #
                </th>
                <th className="py-2 px-1 font-label text-[11px] font-semibold text-light-on-surface-variant">
                  Joueur / Club
                </th>
                <th className="py-2 px-1 text-center font-label text-[11px] font-semibold text-light-on-surface-variant">
                  MJ
                </th>
                <th className="py-2 px-1 text-center font-label text-[11px] font-semibold text-light-on-surface-variant">
                  Diff
                </th>
                <th className="py-2 pl-1 pr-4 text-right font-label text-[11px] font-semibold text-light-on-surface-variant">
                  Pts
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {standings.map((row, idx) => {
                const isQualif = idx < 2;
                const diffSign = row.diff > 0 ? `+${row.diff}` : String(row.diff);
                return (
                  <tr
                    key={row.player.id}
                    className={isQualif ? 'bg-light-surface-container-lowest' : 'bg-light-surface-container-low/50'}
                  >
                    <td className="py-3 pl-4 pr-1">
                      <span
                        className={`font-mono text-[13px] font-semibold tabular-nums ${
                          isQualif ? 'text-success' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </td>
                    <td className="py-3 px-1">
                      <div className="flex flex-col">
                        <span className="font-label text-[14px] font-semibold text-light-on-surface">
                          {row.player.shortName} · Ch. {row.player.room}
                        </span>
                        <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                          {row.club?.name ?? 'Club libre'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-1 text-center font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
                      {row.mj}
                    </td>
                    <td className="py-3 px-1 text-center font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                      {diffSign}
                    </td>
                    <td className="py-3 pl-1 pr-4 text-right font-mono text-[13px] font-semibold text-light-primary tabular-nums">
                      {row.pts}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Matchday Scoreboard */}
      <section aria-label="Matchs du groupe" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">Matchs en cours</h2>
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
            Ajuste le score
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {pouleMatches.map((m) => {
            const homePlayer = state.players.find((p) => p.id === m.homePlayerId);
            const awayPlayer = state.players.find((p) => p.id === m.awayPlayerId);
            const homeClub = state.clubs.find((c) => c.ownerId === m.homePlayerId);
            const awayClub = state.clubs.find((c) => c.ownerId === m.awayPlayerId);
            return (
              <article
                key={m.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 shadow-sm flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-label text-[11px] font-semibold ${
                      m.status === 'En direct' ? 'text-light-secondary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {m.status}
                  </span>
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    Poule {currentPoule}
                  </span>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface text-left truncate">
                    {homePlayer?.shortName} ({homeClub?.shortName ?? 'Club'})
                  </span>
                  <div className="flex items-center justify-center gap-1.5 bg-light-surface-container-low border border-light-outline-variant rounded py-1 px-2">
                    <button
                      type="button"
                      aria-label="Ajouter un but domicile"
                      onClick={() => {
                        adjustMatchScore(m.id, 'H', 1, 6);
                        showToast(`Score mis à jour : ${(m.scoreH + 1) % 6} - ${m.scoreA}`);
                      }}
                      className="font-mono text-[14px] font-semibold text-light-primary px-1.5"
                    >
                      +
                    </button>
                    <span className="font-mono text-[13px] font-semibold text-light-on-surface tabular-nums">
                      {m.scoreH} - {m.scoreA}
                    </span>
                    <button
                      type="button"
                      aria-label="Ajouter un but extérieur"
                      onClick={() => {
                        adjustMatchScore(m.id, 'A', 1, 6);
                        showToast(`Score mis à jour : ${m.scoreH} - ${(m.scoreA + 1) % 6}`);
                      }}
                      className="font-mono text-[14px] font-semibold text-light-primary px-1.5"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-label text-[14px] font-semibold text-light-on-surface text-right truncate">
                    {awayPlayer?.shortName} ({awayClub?.shortName ?? 'Club'})
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
