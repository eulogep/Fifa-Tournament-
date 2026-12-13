import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { ResilientImage } from '../components/AppShell';
import { computeObservedPlayerStats } from '../utils/creativeResetLogic';
import { generateEventReport } from '../utils/smartOrganizerLogic';
import type { BestMoment } from '../types/tournament';

const FINALISTS = [
  {
    id: 'toi',
    label: 'Toi (Real)',
    winner: 'Toi · Ch. 204',
    club: 'Real Madrid · Poule A',
    record: '5V - 0D',
    score: '3 - 1',
    diff: '+11',
  },
  {
    id: 'lucas',
    label: 'Lucas (City)',
    winner: 'Lucas · Ch. 112',
    club: 'Man. City · Poule B',
    record: '4V - 1D',
    score: '2 - 1',
    diff: '+8',
  },
  {
    id: 'ines',
    label: 'Inès (PSG)',
    winner: 'Inès · Ch. 308',
    club: 'PSG · Poule A',
    record: '4V - 1D',
    score: '2 - 0',
    diff: '+7',
  },
];

export function AfficheChampionScreen() {
  const { state, showToast, addBestMoment } = useTournament();
  const [activeTab, setActiveTab] = useState<'poster' | 'moments' | 'hof'>('poster');
  const [selectedId, setSelectedId] = useState(FINALISTS[0].id);

  // Best Moments form state (requires explicit participant consent)
  const [momentTitle, setMomentTitle] = useState('');
  const [momentCategory, setMomentCategory] = useState<BestMoment['category']>('Meilleur but');
  const [momentPlayers, setMomentPlayers] = useState('');
  const [momentDesc, setMomentDesc] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);

  const editionNum = state.editionNumber ?? 1;
  const champ = FINALISTS.find((f) => f.id === selectedId) ?? FINALISTS[0];
  const displayWinner = selectedId === 'toi' && state.grandChampion ? state.grandChampion : champ.winner;

  const liveReport = useMemo(() => generateEventReport(state), [state]);
  const liveRecords = useMemo(() => {
    const scored = state.players.map((p) => ({
      player: p,
      stats: computeObservedPlayerStats(p.id, state.matches),
    }));
    const bestAttack = [...scored].sort((a, b) => b.stats.goalsFor - a.stats.goalsFor)[0];
    const bestDefense = [...scored]
      .filter((x) => x.stats.matchesPlayed > 0)
      .sort((a, b) => a.stats.goalsAgainst - b.stats.goalsAgainst)[0];
    return { bestAttack, bestDefense };
  }, [state.players, state.matches]);

  const handleMomentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = addBestMoment({
      title: momentTitle,
      category: momentCategory,
      playersInvolved: momentPlayers,
      description: momentDesc,
      consentConfirmed: consentChecked,
    });
    if (ok) {
      setMomentTitle('');
      setMomentPlayers('');
      setMomentDesc('');
      setConsentChecked(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Champion, Best Moments et Hall of Fame VOLÉE 94" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            VOLÉE 94 · PALMARÈS, MOMENTS & HALL OF FAME
          </span>
          <span className="font-mono text-[13px] font-semibold text-[#9AA6B8] tabular-nums">
            Édition #{editionNum}
          </span>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] text-balance">
          Champion, Best Moments & Hall of Fame
        </h1>
      </section>

      {/* Unified Tab Switcher (Zero Extra Screens) */}
      <div role="tablist" aria-label="Sections Champion et Mémoire" className="flex flex-wrap gap-2">
        {(
          [
            { id: 'poster', label: 'Affiche Champion' },
            { id: 'moments', label: `05 · Best Moments (${(state.bestMoments ?? []).length})` },
            { id: 'hof', label: `06 · Hall of Fame VOLÉE 94 (${(state.hallOfFame ?? []).length + 1})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-mono text-xs font-bold border transition-colors ${
                active
                  ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                  : 'bg-[#121720] text-[#C8D1DF] border-[#252E3D] hover:border-[#E8B931]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Champion Poster */}
      {activeTab === 'poster' && (
        <>
          <article
            aria-label="Aperçu de l'affiche du champion"
            className="rounded-xl overflow-hidden border border-[#E8B931]/40 bg-[#0A0D12] text-[#F4F6F9] shadow-2xl flex flex-col"
          >
            <div className="relative">
              <ResilientImage
                src="/src/assets/images/reset_poster_artwork_1797134760850.jpg"
                alt="Affiche officielle du champion VOLÉE 94"
                className="w-full h-56 md:h-64 object-cover"
                fallbackTitle="Champion VOLÉE 94"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D12] via-[#0A0D12]/65 to-[#0A0D12]/30 flex flex-col justify-between p-5">
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-[#E8B931] font-bold">VAINQUEUR OFFICIEL</span>
                  <span className="text-white/85 tabular-nums">VOLÉE 94 · ÉDITION #{editionNum}</span>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="font-mono text-xs text-[#E8B931]">{champ.club}</span>
                  <h2 className="font-athletic uppercase text-4xl md:text-5xl leading-none font-extrabold text-white">
                    {displayWinner}
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-5 flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2 bg-[#121720] border border-[#252E3D] rounded-lg p-3">
                <div className="flex flex-col items-center">
                  <span className="font-mono text-[11px] text-[#E8B931]">BILAN</span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">{champ.record}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-mono text-[11px] text-[#E8B931]">FINALE</span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">{champ.score}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="font-mono text-[11px] text-[#E8B931]">DIFF.</span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">{champ.diff}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#9AA6B8]">
                <span>Récompense secrète · Remise officielle en salle B2</span>
                <span className="material-symbols-outlined text-[18px] text-[#E8B931]" aria-hidden="true">
                  verified
                </span>
              </div>
            </div>
          </article>

          <section
            aria-label="Personnaliser l'affiche"
            className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-3"
          >
            <h2 className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9]">
              Générer pour un finaliste
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {FINALISTS.map((f) => {
                const active = selectedId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(f.id)}
                    className={`px-3 py-1.5 rounded-md border font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                        : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D] hover:border-[#E8B931]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => showToast('Affiche prête pour WhatsApp !')}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#E8B931] text-[#0A0D12] px-3 py-2.5 clip-angle-60 font-bold text-xs hover:bg-[#F5CA4C] whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  share
                </span>
                <span>Partager</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('moments')}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#0A0D12] text-[#F4F6F9] px-3 py-2.5 rounded border border-[#252E3D] hover:border-[#E8B931] font-semibold text-xs whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  movie
                </span>
                <span>Ajouter un Best Moment</span>
              </button>
            </div>
          </section>
        </>
      )}

      {/* TAB 2: 05 — Best Moments (Explicit Participant Consent Required) */}
      {activeTab === 'moments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleMomentSubmit}
            aria-label="Enregistrer un Best Moment"
            className="lg:col-span-5 bg-[#121720] border border-[#E8B931]/35 rounded-xl p-5 flex flex-col gap-4"
          >
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
                05 · BEST MOMENTS (AVEC ACCORD)
              </span>
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                Archiver un temps fort
              </h2>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Catégorie</span>
              <select
                value={momentCategory}
                onChange={(e) => setMomentCategory(e.target.value as BestMoment['category'])}
                className="bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-sm text-[#F4F6F9]"
              >
                <option value="Meilleur but">Meilleur but</option>
                <option value="Remontada">Remontada</option>
                <option value="Moment drôle">Moment drôle</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Titre du moment *</span>
              <input
                type="text"
                value={momentTitle}
                onChange={(e) => setMomentTitle(e.target.value)}
                placeholder="Ex. Retourné acrobatique à la 90e"
                className="bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-sm text-[#F4F6F9]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Joueurs concernés</span>
              <input
                type="text"
                value={momentPlayers}
                onChange={(e) => setMomentPlayers(e.target.value)}
                placeholder="Ex. Lucas (City) vs Mehdi (Barça)"
                className="bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-sm text-[#F4F6F9]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Ce qui s’est passé</span>
              <textarea
                rows={2}
                value={momentDesc}
                onChange={(e) => setMomentDesc(e.target.value)}
                placeholder="Raconte le contexte en Salle B2..."
                className="bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-sm text-[#F4F6F9]"
              />
            </label>

            <label className="flex items-start gap-2.5 bg-[#0A0D12] border border-[#1E9E5A]/40 rounded-lg p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 accent-[#1E9E5A]"
              />
              <span className="font-body text-xs text-[#C8D1DF]">
                Je confirme que <strong>tous les participants mentionnés ont donné leur accord</strong> pour conserver ce souvenir dans VOLÉE 94.
              </span>
            </label>

            <button
              type="submit"
              disabled={!consentChecked || momentTitle.trim().length === 0}
              className="w-full bg-[#1E9E5A] text-[#0A0D12] clip-angle-60 py-2.5 font-bold text-sm hover:bg-[#3EE089] disabled:opacity-40 transition-colors"
            >
              Publier ce Best Moment
            </button>
          </form>

          <section
            aria-label="Galerie Best Moments validés"
            className="lg:col-span-7 flex flex-col gap-3"
          >
            {(state.bestMoments ?? []).map((bm) => (
              <article
                key={bm.id}
                className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#E8B931]/15 text-[#E8B931] border border-[#E8B931]/30">
                    {bm.category}
                  </span>
                  <span className="font-mono text-[10px] text-[#3EE089]">
                    Accord participants validé ✓ · {bm.createdAt}
                  </span>
                </div>
                <h3 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                  {bm.title}
                </h3>
                <p className="font-mono text-xs text-[#E8B931]">{bm.playersInvolved}</p>
                <p className="font-body text-sm text-[#C8D1DF]">{bm.description}</p>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* TAB 3: 06 — Hall of Fame VOLÉE 94 */}
      {activeTab === 'hof' && (
        <div className="flex flex-col gap-6">
          {/* Live Edition Records */}
          <section
            aria-label="Records en direct de l'édition courante"
            className="bg-[#121720] border border-[#E8B931]/40 rounded-xl p-5 flex flex-col gap-4"
          >
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
                06 · HALL OF FAME VOLÉE 94 — RECORDS LIVE (ÉDITION #{editionNum})
              </span>
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                Distinctions & records de la soirée
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5">
                <p className="font-mono text-[10px] text-[#9AA6B8]">CHAMPION EN COURS</p>
                <p className="font-athletic uppercase text-xl font-extrabold text-[#E8B931] mt-1">
                  {state.grandChampion}
                </p>
              </div>
              <div className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5">
                <p className="font-mono text-[10px] text-[#9AA6B8]">MEILLEUR BUTEUR</p>
                <p className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9] mt-1">
                  {liveRecords.bestAttack && liveRecords.bestAttack.stats.goalsFor > 0
                    ? `${liveRecords.bestAttack.player.shortName} (${liveRecords.bestAttack.stats.goalsFor} buts)`
                    : 'En cours'}
                </p>
              </div>
              <div className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5">
                <p className="font-mono text-[10px] text-[#9AA6B8]">MEILLEURE DÉFENSE</p>
                <p className="font-athletic uppercase text-xl font-extrabold text-[#3EE089] mt-1">
                  {liveRecords.bestDefense
                    ? `${liveRecords.bestDefense.player.shortName} (${liveRecords.bestDefense.stats.goalsAgainst} enc.)`
                    : 'En cours'}
                </p>
              </div>
              <div className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5">
                <p className="font-mono text-[10px] text-[#9AA6B8]">BUTS CUMULÉS</p>
                <p className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9] mt-1 tabular-nums">
                  {liveReport.totalGoals} buts ({liveReport.avgGoalsPerMatch}/m)
                </p>
              </div>
            </div>
          </section>

          {/* Archived Editions */}
          <section aria-label="Archives des éditions VOLÉE 94" className="flex flex-col gap-3">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Éditions archivées VOLÉE 94
            </h2>
            {(state.hallOfFame ?? []).map((ed) => (
              <article
                key={`${ed.editionNumber}-${ed.label}`}
                className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase text-[#E8B931]">
                    {ed.label}
                  </span>
                  <span className="font-mono text-xs text-[#9AA6B8]">{ed.dateLabel}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="bg-[#0A0D12] rounded p-3 border border-[#252E3D]">
                    <p className="text-[10px] text-[#9AA6B8]">CHAMPION</p>
                    <p className="font-bold text-[#F4F6F9] mt-0.5">{ed.champion}</p>
                    <p className="text-[10px] text-[#E8B931]">{ed.championClub}</p>
                  </div>
                  <div className="bg-[#0A0D12] rounded p-3 border border-[#252E3D]">
                    <p className="text-[10px] text-[#9AA6B8]">FINALISTE</p>
                    <p className="font-bold text-[#F4F6F9] mt-0.5">{ed.runnerUp}</p>
                  </div>
                  <div className="bg-[#0A0D12] rounded p-3 border border-[#252E3D]">
                    <p className="text-[10px] text-[#9AA6B8]">MEILLEUR BUTEUR</p>
                    <p className="font-bold text-[#F4F6F9] mt-0.5">{ed.topScorer}</p>
                  </div>
                  <div className="bg-[#0A0D12] rounded p-3 border border-[#252E3D]">
                    <p className="text-[10px] text-[#9AA6B8]">FAIR-PLAY · BUTS</p>
                    <p className="font-bold text-[#3EE089] mt-0.5">
                      {ed.fairPlayWinner} · {ed.totalGoals} buts
                    </p>
                  </div>
                </div>
                <p className="font-body text-xs text-[#C8D1DF]">{ed.highlightNote}</p>
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
