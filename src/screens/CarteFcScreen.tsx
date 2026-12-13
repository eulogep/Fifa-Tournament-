import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';
import { computePlayerEvolution, evaluateEveningMissions } from '../utils/smartOrganizerLogic';

export function CarteFcScreen() {
  const { state, getPlayerClub, showToast } = useTournament();
  const [selectedPlayerId, setSelectedPlayerId] = useState(state.players[0].id);
  const [portraitMode, setPortraitMode] = useState<'maillot' | 'initiales' | 'silhouette'>('maillot');
  const [cardVariant, setCardVariant] = useState<'evolution' | 'souvenir'>('evolution');

  const player = state.players.find((p) => p.id === selectedPlayerId) ?? state.players[0];
  const club = getPlayerClub(player.id);
  const evaluatedMissions = useMemo(
    () => evaluateEveningMissions(state.missions ?? [], player.id, state),
    [state, player.id],
  );
  const doneMissions = evaluatedMissions.filter((m) => m.completed).length;

  const evolution = useMemo(
    () => computePlayerEvolution(player.id, state.matches, doneMissions),
    [player.id, state.matches, doneMissions],
  );
  const observed = evolution.stats;

  const borderAccent =
    evolution.level >= 4 ? '#E8B931' : evolution.level === 3 ? '#3EE089' : '#60A5FA';

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Identité joueur & Player Evolution" className="flex flex-col gap-1">
        <p className="font-mono text-xs text-[#E8B931]">
          02 · PLAYER EVOLUTION · VOLÉE 94 ÉDITION #{state.editionNumber ?? 1} · ZÉRO PHOTO OBLIGATOIRE
        </p>
        <h1 className="font-athletic uppercase text-4xl font-extrabold tracking-tight text-[#F4F6F9]">
          Carte Joueur Évolutive
        </h1>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Evolving Collector Card */}
        <div className="lg:col-span-5 flex justify-center">
          <article
            aria-label={`Carte joueur évolutive de ${player.pseudo}`}
            className="w-full max-w-[340px] clip-angle-60 border-2 p-6 shadow-2xl jersey-knit-pattern"
            style={{
              background:
                cardVariant === 'souvenir'
                  ? 'linear-gradient(155deg, #2D220E 0%, #0D1118 55%, #1E170A 100%)'
                  : 'linear-gradient(155deg, #171F2E 0%, #0A0D12 60%, #241D0E 100%)',
              borderColor: cardVariant === 'souvenir' ? '#E8B931' : borderAccent,
              color: '#F4F6F9',
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-[#E8B931]">
                  {cardVariant === 'souvenir'
                    ? `Souvenir · VOLÉE 94 #${state.editionNumber ?? 1}`
                    : `NIV. ${evolution.level} · ${evolution.cardFrame}`}
                </p>
                <p className="text-4xl font-extrabold font-athletic leading-none mt-1 tabular-nums">
                  {observed.hasPlayed ? `${observed.points} PTS` : 'PRÊT'}
                </p>
                <p className="text-xs font-mono text-[#9AA6B8] mt-1">
                  {player.pos} · {club?.countryCode ?? 'RES'} · {evolution.xp} XP
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-mono text-[#9AA6B8]">RÉSIDENCE</p>
                <p className="text-xs font-bold">{player.building}</p>
                <p className="text-xs font-mono text-[#9AA6B8]">Ch. {player.room}</p>
              </div>
            </div>

            {/* Optional Portrait Visual (No mandatory photo) */}
            <div className="my-5 flex flex-col items-center justify-center py-5 rounded-xl bg-white/[0.04] border border-white/10">
              {portraitMode === 'maillot' && <FootballJerseyCrest clubId={club?.id} size={96} />}
              {portraitMode === 'initiales' && (
                <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-extrabold font-athletic border-2 border-[#E8B931] bg-white/5">
                  {player.shortName.slice(0, 2).toUpperCase()}
                </div>
              )}
              {portraitMode === 'silhouette' && (
                <div className="w-24 h-24 rounded-full overflow-hidden border border-white/20 flex items-center justify-center bg-black/50">
                  <svg width="72" height="72" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                    <circle cx="40" cy="26" r="14" fill="rgba(255,255,255,0.22)" />
                    <path d="M16 70C18 52 28 46 40 46C52 46 62 52 64 70" fill="rgba(255,255,255,0.22)" />
                    <path d="M26 48L40 58L54 48" stroke="#E8B931" strokeWidth="2.5" />
                  </svg>
                </div>
              )}
              <p className="text-[11px] font-mono text-[#9AA6B8] mt-2.5 text-center">
                {evolution.title}
              </p>
            </div>

            {/* Declared Preferences Lockup */}
            <div className="text-center pb-4 border-b border-white/12 space-y-1">
              <h2 className="font-athletic uppercase text-3xl font-extrabold leading-none text-[#F4F6F9]">
                {player.pseudo}
              </h2>
              <p className="text-xs font-semibold text-white/90">
                {club?.name ?? 'Club libre'} · Poule {player.poule}
              </p>
              <p className="text-[11px] font-mono text-[#9AA6B8]">
                Style déclaré : {player.styleBadge}
              </p>
            </div>

            {/* Strictly Observed Tournament Stats */}
            <div className="pt-4">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#9AA6B8] mb-2.5 text-center">
                Performances réellement observées
              </p>
              <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
                <div className="bg-white/5 rounded py-2">
                  <p className="text-base font-bold text-white">{observed.matchesPlayed}</p>
                  <p className="text-[10px] text-[#9AA6B8]">MJ</p>
                </div>
                <div className="bg-white/5 rounded py-2">
                  <p className="text-base font-bold text-white">
                    {observed.wins}-{observed.draws}-{observed.losses}
                  </p>
                  <p className="text-[10px] text-[#9AA6B8]">V-N-D</p>
                </div>
                <div className="bg-white/5 rounded py-2">
                  <p className="text-base font-bold text-white">{observed.goalsFor}</p>
                  <p className="text-[10px] text-[#9AA6B8]">BUTS</p>
                </div>
                <div className="bg-white/5 rounded py-2">
                  <p className="text-base font-bold text-[#E8B931]">
                    {observed.goalDiff > 0 ? `+${observed.goalDiff}` : observed.goalDiff}
                  </p>
                  <p className="text-[10px] text-[#9AA6B8]">DIFF</p>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* Evolution Tracker & Customization */}
        <section
          aria-label="Progression Player Evolution et personnalisation"
          className="lg:col-span-7 bg-[#121720] border border-[#252E3D] rounded-xl p-6 flex flex-col gap-5"
        >
          {/* Player Evolution Progress Panel */}
          <div className="rounded-lg bg-[#0A0D12] border border-[#E8B931]/35 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
                  PLAYER EVOLUTION · PALIER {evolution.level}/5
                </p>
                <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                  {evolution.cardFrame} — {evolution.xp} XP
                </h2>
              </div>
              <span className="font-mono text-xs font-bold text-[#3EE089] tabular-nums">
                {evolution.progressPercent}%
              </span>
            </div>

            <div
              className="w-full h-2.5 rounded-full bg-[#1A212E] overflow-hidden"
              role="progressbar"
              aria-valuenow={evolution.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progression Player Evolution"
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${evolution.progressPercent}%`, backgroundColor: borderAccent }}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {evolution.souvenirBadges.length > 0 ? (
                evolution.souvenirBadges.map((badge) => (
                  <span
                    key={badge}
                    className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded bg-[#1E9E5A]/15 text-[#3EE089] border border-[#1E9E5A]/40"
                  >
                    ★ {badge}
                  </span>
                ))
              ) : (
                <span className="font-mono text-[11px] text-[#9AA6B8]">
                  Dispute ton 1er match officiel ou valide une mission pour débloquer tes badges souvenirs.
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Changer de résident
            </h2>
            <div className="flex flex-wrap gap-2">
              {state.players.map((p) => {
                const active = p.id === player.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedPlayerId(p.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                        : 'bg-[#0A0D12] text-[#9AA6B8] border-[#252E3D] hover:text-white'
                    }`}
                  >
                    {p.pseudo}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-[#9AA6B8]">VISUEL (PORTRAIT FACULTATIF)</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'maillot', label: 'Maillot' },
                    { id: 'initiales', label: 'Initiales' },
                    { id: 'silhouette', label: 'Silhouette' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPortraitMode(opt.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                      portraitMode === opt.id
                        ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                        : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-mono text-[#9AA6B8]">ÉTAT DE LA CARTE</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCardVariant('evolution')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                    cardVariant === 'evolution'
                      ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                      : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D]'
                  }`}
                >
                  Évolution live
                </button>
                <button
                  type="button"
                  onClick={() => setCardVariant('souvenir')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border ${
                    cardVariant === 'souvenir'
                      ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                      : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D]'
                  }`}
                >
                  Carte Souvenir
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#9AA6B8] leading-relaxed border-t border-[#252E3D] pt-4">
            La carte évolue uniquement à partir des matchs observés ({observed.matchesPlayed} MJ, {observed.wins}V, {observed.goalsFor} buts) et des missions de la soirée ({doneMissions} accomplies). Elle devient ton souvenir personnalisé VOLÉE 94.
          </p>

          <button
            type="button"
            onClick={() => showToast(`Carte Souvenir VOLÉE 94 de ${player.pseudo} (Niv. ${evolution.level}) prête à partager`)}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#E8B931] text-[#0A0D12] px-4 py-3 clip-angle-60 font-bold text-sm hover:bg-[#F5CA4C] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              share
            </span>
            <span>Partager ma carte évolutive</span>
          </button>
        </section>
      </div>
    </div>
  );
}
