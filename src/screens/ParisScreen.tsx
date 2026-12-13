import React from 'react';
import { useTournament } from '../context/TournamentContext';

export function ParisScreen() {
  const { state, getPlayerClub, placeWinnerBet, pickMatchProno, toggleChallenge, setActiveScreen } =
    useTournament();

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header + Free Points Wallet */}
      <section aria-label="Paris amicaux et pronostics" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-[11px] font-semibold bg-success-container text-on-success-container px-2 py-0.5 rounded-full">
            100% Gratuit · Pour la gloire
          </span>
          <button
            type="button"
            onClick={() => setActiveScreen('boutique')}
            className="flex items-center gap-1.5 bg-light-surface-container-low border border-light-outline-variant px-3 py-0.5 rounded-full hover:border-light-primary transition-colors"
          >
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">Jetons</span>
            <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
              {state.pointsWallet} pts
            </span>
          </button>
        </div>
        <h1 className="font-display text-[28px] leading-[34px] font-bold text-light-on-surface text-balance">
          Paris, Pronos &amp; Défis
        </h1>
      </section>

      {/* Bet on the Tournament Winner */}
      <section
        aria-label="Parier sur le vainqueur"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-[18px] font-bold text-light-on-surface">
              Qui va gagner le tournoi ?
            </h2>
            <p className="font-body text-[13px] font-medium text-light-on-surface-variant">
              Mise 25 pts sur ton favori.
            </p>
          </div>
          <span className="font-label text-[11px] font-semibold text-light-secondary">Vainqueur final</span>
        </div>

        <div className="flex flex-col gap-2">
          {state.betCandidates.map((c) => {
            const p = state.players.find((pl) => pl.id === c.playerId);
            const club = p ? getPlayerClub(p.id) : undefined;
            if (!p) return null;
            return (
              <div
                key={c.playerId}
                className={`flex items-center justify-between gap-2 p-3 rounded border ${
                  c.staked > 0
                    ? 'bg-light-surface-container-low border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    {p.shortName} · Ch. {p.room}
                  </span>
                  <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                    {club?.name ?? 'Club'} · Cote {c.odds}
                    {c.staked > 0 ? ` · Misé ${c.staked} pts` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => placeWinnerBet(c.playerId)}
                  className="inline-flex items-center justify-center bg-light-primary text-light-on-primary px-3 py-1.5 rounded border border-light-primary hover:bg-light-primary-container shrink-0"
                >
                  <span className="font-label text-[11px] font-semibold">Parier 25</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Next Match 1N2 Prediction */}
      <section
        aria-label="Pronostic du prochain match"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
            Prono · Chloé vs Sami
          </h2>
          <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant tabular-nums">
            21:25
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'Chloé' as const, pct: '45%' },
            { id: 'Nul' as const, pct: '25%' },
            { id: 'Sami' as const, pct: '30%' },
          ].map((opt) => {
            const active = state.matchProno === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => pickMatchProno(opt.id)}
                className={`rounded py-2 px-1 flex flex-col items-center gap-1 border transition-colors ${
                  active
                    ? 'bg-light-primary/10 border-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <span className="font-label text-[14px] font-semibold text-light-on-surface">{opt.id}</span>
                <span className="font-mono text-[13px] font-semibold text-light-primary tabular-nums">
                  {opt.pct}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Evening Challenges */}
      <section
        aria-label="Défis du soir"
        className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] font-bold text-light-on-surface">Défis du soir</h2>
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
            +15 pts / défi
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {state.challenges.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => toggleChallenge(ch.id)}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 flex items-center justify-between gap-2 text-left hover:border-light-primary transition-colors"
            >
              <div className="flex flex-col">
                <span className="font-label text-[14px] font-semibold text-light-on-surface">
                  {ch.title}
                </span>
                <span className="font-body text-[13px] font-medium text-light-on-surface-variant">
                  {ch.description}
                </span>
              </div>
              <span
                className={`font-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                  ch.completed
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                {ch.completed ? 'Validé' : 'À faire'}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
