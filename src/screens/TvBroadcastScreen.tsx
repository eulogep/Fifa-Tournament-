import React from 'react';
import { VAULT_CHEST_IMG, useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';

export function TvBroadcastScreen() {
  const { state, getStandings, getPlayerClub, adjustMatchScore } = useTournament();

  const liveMatch = state.matches.find((m) => m.status === 'En direct') ?? state.matches[0];
  const homePlayer = state.players.find((p) => p.id === liveMatch.homePlayerId);
  const awayPlayer = state.players.find((p) => p.id === liveMatch.awayPlayerId);
  const homeClub = homePlayer ? getPlayerClub(homePlayer.id) : undefined;
  const awayClub = awayPlayer ? getPlayerClub(awayPlayer.id) : undefined;

  const standingsA = getStandings('A');
  const standingsB = getStandings('B');
  const unlockedClues = state.vaultClues.filter((c) => c.unlocked);
  const latestClue = unlockedClues[unlockedClues.length - 1];

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col gap-6">
      {/* Broadcast Top Bug */}
      <header className="bg-[#121720] border border-[#252E3D] rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 clip-angle-60 bg-[#E8B931] text-[#0A0D12] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px] filled" aria-hidden="true">
              sports_soccer
            </span>
          </div>
          <div>
            <h1 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9] leading-none">
              RESIDENCE CUP · SALON COMMUN SALLE B2
            </h1>
            <p className="font-mono text-xs text-[#9AA6B8] mt-1">
              DIFFUSION GRAND ÉCRAN · PHASE : {state.phase.toUpperCase()} · 8 JOUEURS · 0 €
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-bold text-[#E8B931]">
          RÉCOMPENSE : {state.vaultOpen ? 'RÉVÉLATION EN SALLE' : 'SCELLÉE JUSQU’À LA FINALE'}
        </span>
      </header>

      {state.tvAnnouncement && (
        <div className="bg-[#E8B931] text-[#0A0D12] clip-angle-60 px-6 py-3 flex items-center justify-between gap-4">
          <span className="font-label text-sm font-bold">{state.tvAnnouncement}</span>
          <span className="font-mono text-xs font-bold">SALLE B2</span>
        </div>
      )}

      {/* Main Broadcast Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left & Center (2 columns): Live Match + Standings + Knockout */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <section
            aria-label="Match en direct"
            className="bg-[#0D1118] border border-[#E8B931]/40 rounded-2xl p-6 md:p-8 pitch-grid-pattern flex flex-col gap-6 shadow-2xl"
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#E8B931] font-bold">
                EN DIRECT · {liveMatch.group.toUpperCase()}
              </span>
              <span className="text-[#9AA6B8]">POSTE PS5 #1 · {liveMatch.scheduledTime}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-11 items-center gap-4">
              <div className="sm:col-span-4 flex flex-col sm:items-end text-center sm:text-right gap-2">
                <FootballJerseyCrest clubId={homeClub?.id} size={64} />
                <div>
                  <p className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
                    {homePlayer?.pseudo}
                  </p>
                  <p className="font-mono text-xs text-[#9AA6B8] mt-1">{homeClub?.name ?? 'Club'}</p>
                </div>
              </div>

              <div className="sm:col-span-3 flex flex-col items-center gap-2">
                <div className="flex items-center justify-center gap-3 bg-[#E8B931] text-[#0A0D12] clip-angle-60 py-3 px-5">
                  <button
                    type="button"
                    aria-label="But domicile"
                    onClick={() => adjustMatchScore(liveMatch.id, 'H', 1, 8)}
                    className="font-mono text-xl font-extrabold px-1 hover:opacity-70"
                  >
                    +
                  </button>
                  <span className="font-mono text-4xl font-extrabold tabular-nums">
                    {liveMatch.scoreH}–{liveMatch.scoreA}
                  </span>
                  <button
                    type="button"
                    aria-label="But extérieur"
                    onClick={() => adjustMatchScore(liveMatch.id, 'A', 1, 8)}
                    className="font-mono text-xl font-extrabold px-1 hover:opacity-70"
                  >
                    +
                  </button>
                </div>
                <span className="font-mono text-[11px] text-[#9AA6B8]">{liveMatch.status}</span>
              </div>

              <div className="sm:col-span-4 flex flex-col sm:items-start text-center sm:text-left gap-2">
                <FootballJerseyCrest clubId={awayClub?.id} size={64} />
                <div>
                  <p className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
                    {awayPlayer?.pseudo}
                  </p>
                  <p className="font-mono text-xs text-[#9AA6B8] mt-1">{awayClub?.name ?? 'Club'}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Poule A & B Standings */}
          <section aria-label="Classements des poules" className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                { label: 'Poule A', rows: standingsA },
                { label: 'Poule B', rows: standingsB },
              ] as const
            ).map((group) => (
              <article
                key={group.label}
                className="bg-[#121720] border border-[#252E3D] rounded-xl overflow-hidden"
              >
                <header className="px-4 py-3 border-b border-[#252E3D] flex items-center justify-between">
                  <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                    {group.label}
                  </h2>
                  <span className="font-mono text-[11px] text-[#22C55E]">Top 2 qualifiés</span>
                </header>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#161C27] border-b border-[#252E3D] font-mono text-[11px] text-[#9AA6B8]">
                      <th className="py-2 pl-4 pr-1">#</th>
                      <th className="py-2 px-1">Joueur</th>
                      <th className="py-2 px-1 text-center">Diff</th>
                      <th className="py-2 pl-1 pr-4 text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#252E3D] font-mono tabular-nums">
                    {group.rows.map((r, idx) => {
                      const qualif = idx < 2;
                      return (
                        <tr key={r.player.id}>
                          <td className={`py-2.5 pl-4 pr-1 text-xs font-bold ${qualif ? 'text-[#E8B931]' : 'text-[#9AA6B8]'}`}>
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-1 font-sans text-sm">
                            <span className="font-semibold text-[#F4F6F9]">{r.player.shortName}</span>
                            <span className="text-xs text-[#9AA6B8] ml-1.5">{r.club?.shortName ?? '—'}</span>
                          </td>
                          <td className="py-2.5 px-1 text-center text-xs text-[#C8D1DF]">
                            {r.diff > 0 ? `+${r.diff}` : r.diff}
                          </td>
                          <td className={`py-2.5 pl-1 pr-4 text-right text-sm font-bold ${qualif ? 'text-[#E8B931]' : 'text-[#9AA6B8]'}`}>
                            {r.pts}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </article>
            ))}
          </section>

          {/* Knockout Road */}
          <section
            aria-label="Tableau final"
            className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                Phase finale
              </h2>
              <span className="font-mono text-xs text-[#9AA6B8]">21:45 · 22:15</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['df1', 'df2', 'fin'] as const).map((matchId) => {
                const match = state.matches.find((m) => m.id === matchId);
                const hp = state.players.find((p) => p.id === match?.homePlayerId);
                const ap = state.players.find((p) => p.id === match?.awayPlayerId);
                const isFinal = matchId === 'fin';
                return (
                  <div
                    key={matchId}
                    className={`rounded-lg p-3.5 border ${
                      isFinal
                        ? 'bg-[#0A0D12] border-[#E8B931]/50'
                        : 'bg-[#161C27] border-[#252E3D]'
                    }`}
                  >
                    <p className="font-mono text-[11px] text-[#E8B931]">
                      {isFinal
                        ? `GRANDE FINALE · ${match?.scheduledTime ?? '22:15'}`
                        : `${match?.group.toUpperCase()} · ${match?.scheduledTime ?? ''}`}
                    </p>
                    <p className="font-athletic uppercase text-xl font-bold mt-1">
                      {isFinal && state.phase === 'Finale'
                        ? state.grandChampion
                        : `${hp?.shortName ?? 'TBD'} vs ${ap?.shortName ?? 'TBD'}`}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Up Next + Secret Vault */}
        <aside className="flex flex-col gap-6">
          <section className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              À suivre sur l&apos;écran
            </h2>
            <div className="flex flex-col gap-2.5">
              {state.matches.slice(2, 5).map((m) => {
                const hp = state.players.find((p) => p.id === m.homePlayerId);
                const ap = state.players.find((p) => p.id === m.awayPlayerId);
                return (
                  <div
                    key={m.id}
                    className="bg-[#161C27] border border-[#252E3D] rounded-lg p-3.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-label text-sm font-bold text-[#F4F6F9]">
                        {hp?.shortName} vs {ap?.shortName}
                      </p>
                      <p className="font-mono text-[11px] text-[#9AA6B8]">{m.group}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#E8B931] tabular-nums">
                      {m.scheduledTime}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="relative rounded-xl overflow-hidden border border-[#E8B931]/40 bg-[#0D1118]">
            <ResilientImage
              src={VAULT_CHEST_IMG}
              alt="Coffre Mystère scellé de la Residence Cup"
              className="w-full h-56 object-cover"
              fallbackTitle="Coffre Mystère"
              fallbackIcon="lock"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D12] via-[#0A0D12]/80 to-[#0A0D12]/25 flex flex-col justify-end p-5 gap-1.5">
              <p className="font-mono text-[11px] font-bold text-[#E8B931]">
                {state.vaultOpen ? 'COFFRE DÉVERROUILLÉ' : 'RÉCOMPENSE SECRÈTE · 22:15'}
              </p>
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                {state.vaultOpen ? 'Révélation en direct en salle !' : 'Le secret reste intact'}
              </h2>
              <p className="font-body text-xs text-[#C8D1DF]">
                {state.vaultOpen
                  ? `Félicitations à ${state.grandChampion} — remise en main propre dans le salon commun.`
                  : `${latestClue?.title ?? 'Indice #1'} · Révélation physique après la finale.`}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
