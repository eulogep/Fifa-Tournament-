import React from 'react';
import { useTournament } from '../context/TournamentContext';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';
import { computeObservedPlayerStats } from '../utils/creativeResetLogic';
import type { ScreenId } from '../types/tournament';

export function EspaceJoueurScreen() {
  const { state, activePlayer, getPlayerClub, setActivePlayerId, setActiveScreen } = useTournament();

  const club = getPlayerClub(activePlayer.id);
  const stats = computeObservedPlayerStats(activePlayer.id, state.matches);
  const myMatches = state.matches.filter(
    (m) => m.homePlayerId === activePlayer.id || m.awayPlayerId === activePlayer.id,
  );
  const nextMatch =
    myMatches.find((m) => m.status === 'En direct') ??
    myMatches.find((m) => m.status === 'À venir') ??
    myMatches[0];

  const opponentId = nextMatch
    ? nextMatch.homePlayerId === activePlayer.id
      ? nextMatch.awayPlayerId
      : nextMatch.homePlayerId
    : null;
  const opponent = state.players.find((p) => p.id === opponentId);
  const opponentClub = opponent ? getPlayerClub(opponent.id) : undefined;

  const quickLinks: { id: ScreenId; title: string; sub: string; icon: string }[] = [
    { id: 'pass', title: 'Mon Pass QR', sub: `#RC-${activePlayer.room} · 0 €`, icon: 'qr_code_2' },
    { id: 'carte-fc', title: 'Ma Carte Joueur FC', sub: 'Stats réelles & portrait libre', icon: 'badge' },
    { id: 'equipes', title: 'Équipes FIFA', sub: club?.name ?? 'Choisir un club', icon: 'shield' },
    { id: 'paris', title: 'Paris & Défis', sub: `${state.pointsWallet} pts à miser`, icon: 'toll' },
    { id: 'boutique', title: 'Boutique BDE', sub: `Bon actif : ${state.voucherEur.toFixed(2).replace('.', ',')} €`, icon: 'storefront' },
    { id: 'sondage', title: 'Sondage & Idées', sub: 'Noter la soirée & proposer', icon: 'rate_review' },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section aria-label="Espace Joueur" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#1E9E5A] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            RÔLE JOUEUR / RÉSIDENT
          </span>
          <button
            type="button"
            onClick={() => setActiveScreen('roles')}
            className="font-mono text-xs text-[#9AA6B8] hover:text-[#E8B931] transition-colors"
          >
            Changer de rôle →
          </button>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Tableau de bord joueur
        </h1>
      </section>

      {/* Active Resident Identity Hero */}
      <section
        aria-label="Profil titulaire actif"
        className="rounded-xl border border-[#E8B931]/40 bg-[#121720] p-5 flex flex-col gap-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-lg bg-[#0A0D12] border border-[#252E3D]">
              <FootballJerseyCrest clubId={club?.id} size={60} />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-athletic uppercase text-3xl font-extrabold text-[#F4F6F9] leading-none">
                  {activePlayer.pseudo}
                </h2>
                <span
                  className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    activePlayer.present
                      ? 'bg-[#1E9E5A]/20 text-[#3EE089] border border-[#1E9E5A]/40'
                      : 'bg-[#252E3D] text-[#9AA6B8]'
                  }`}
                >
                  {activePlayer.present ? 'Présent · Salle B2' : 'Pointage en attente'}
                </span>
              </div>
              <p className="font-body text-xs text-[#9AA6B8]">
                {activePlayer.building} · Chambre {activePlayer.room} · Poule {activePlayer.poule} ·{' '}
                <span className="text-[#E8B931] font-semibold">{club?.name ?? 'Club non choisi'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3">
            <div className="flex flex-col items-center px-2">
              <span className="font-mono text-lg font-bold text-[#E8B931] tabular-nums">{stats.points}</span>
              <span className="font-mono text-[10px] text-[#9AA6B8]">PTS</span>
            </div>
            <div className="flex flex-col items-center px-2 border-l border-[#252E3D]">
              <span className="font-mono text-lg font-bold text-[#F4F6F9] tabular-nums">{stats.matchesPlayed}</span>
              <span className="font-mono text-[10px] text-[#9AA6B8]">MJ</span>
            </div>
            <div className="flex flex-col items-center px-2 border-l border-[#252E3D]">
              <span className="font-mono text-lg font-bold text-[#F4F6F9] tabular-nums">{stats.goalsFor}</span>
              <span className="font-mono text-[10px] text-[#9AA6B8]">BUTS</span>
            </div>
            <div className="flex flex-col items-center px-2 border-l border-[#252E3D]">
              <span className="font-mono text-lg font-bold text-[#3EE089] tabular-nums">
                {state.pointsWallet}
              </span>
              <span className="font-mono text-[10px] text-[#9AA6B8]">JETONS</span>
            </div>
          </div>
        </div>

        {/* Switch Active Player */}
        <div className="flex flex-col gap-2 pt-3 border-t border-[#252E3D]">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9AA6B8]">
            Changer de résident actif
          </span>
          <div className="flex flex-wrap gap-1.5">
            {state.players.map((p) => {
              const active = p.id === activePlayer.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActivePlayerId(p.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-colors ${
                    active
                      ? 'bg-[#E8B931] text-[#0A0D12]'
                      : 'bg-[#0A0D12] text-[#C8D1DF] border border-[#252E3D] hover:border-[#E8B931]'
                  }`}
                >
                  {p.pseudo}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Next Scheduled Match */}
      {nextMatch && (
        <section
          aria-label="Mon prochain match"
          className="rounded-xl border border-[#252E3D] bg-[#121720] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-bold uppercase text-[#E8B931]">
              {nextMatch.group} · {nextMatch.scheduledTime} · {nextMatch.consoleStation ?? 'PS5 #1'} · {nextMatch.status}
            </span>
            <h3 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              {activePlayer.shortName} vs {opponent?.shortName ?? 'Adversaire'} ({opponentClub?.shortName ?? 'Club'})
            </h3>
            <p className="font-body text-xs text-[#9AA6B8]">
              {nextMatch.note || nextMatch.h2h}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveScreen('battle')}
              className="px-3.5 py-2 bg-[#1A212E] border border-[#252E3D] rounded text-xs font-semibold text-[#F4F6F9] hover:border-[#E8B931] transition-colors"
            >
              Affiche VS
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('scores')}
              className="px-3.5 py-2 bg-[#E8B931] text-[#0A0D12] clip-angle-60 text-xs font-bold hover:bg-[#F5CA4C] transition-colors"
            >
              Voir classement
            </button>
          </div>
        </section>
      )}

      {/* Quick Access Grid */}
      <section aria-label="Mes outils joueur" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {quickLinks.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveScreen(item.id)}
            className="bg-[#121720] border border-[#252E3D] hover:border-[#E8B931] rounded-xl p-4 text-left flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9] leading-tight">
                {item.title}
              </span>
              <span className="font-mono text-[11px] text-[#9AA6B8] truncate">{item.sub}</span>
            </div>
            <span className="material-symbols-outlined text-[22px] text-[#E8B931] shrink-0" aria-hidden="true">
              {item.icon}
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}
