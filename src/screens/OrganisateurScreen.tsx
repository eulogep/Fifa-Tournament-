import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';
import { buildWhatsAppTournamentRecap } from '../utils/tournamentOpsLogic';
import { detectOrganizerAlerts } from '../utils/smartOrganizerLogic';
import { SmartOrganizerPanels } from '../components/SmartOrganizerPanels';
import type { TournamentMatch } from '../types/tournament';

type MatchFilter = 'all' | 'poules' | 'finale' | 'pending';
type OrganizerSectionTab = 'scores' | 'schedule' | 'referee' | 'closing';

const QUICK_ANNOTATIONS = [
  'Prolongations',
  'TAB',
  'But 90’',
  'Remontada',
  'Clean sheet',
  'Forfait',
];

const QUICK_TV_BANNERS = [
  'Pause 10 min · Stand BDE ouvert en Salle B2',
  'Demi-finales dans 5 min · Consoles PS5 #1 & #2 prêtes',
  'Grande Finale imminente · Tous au Salon Commun !',
  'Sondage & idées Édition #2 ouvert sur l’app',
];

export function OrganisateurScreen() {
  const {
    state,
    getPlayerClub,
    adjustMatchScore,
    setMatchStatus,
    setMatchConsole,
    updateMatchNote,
    toggleMatchValidated,
    validateAllFinishedMatches,
    markAllPlayersPresent,
    setPouleWinner,
    publishChampion,
    applyAutoWinnersAndBracket,
    setPhase,
    announceOnTV,
    clearTvAnnouncement,
    toggleChecklistItem,
    revealClue,
    toggleVaultOpen,
    triggerPlayerWalkout,
    applySmartSchedule,
    shiftScheduleDelay,
    setActiveScreen,
    showToast,
  } = useTournament();

  const [orgTab, setOrgTab] = useState<OrganizerSectionTab>('scores');
  const [matchFilter, setMatchFilter] = useState<MatchFilter>('all');
  const [champDraft, setChampDraft] = useState(state.grandChampion);
  const [tvDraft, setTvDraft] = useState('');

  const alerts = useMemo(() => detectOrganizerAlerts(state), [state]);
  const nextUpcomingMatch = useMemo(
    () => state.matches.find((m) => m.status === 'À venir') ?? state.matches[0],
    [state.matches],
  );

  const presentCount = state.players.filter((p) => p.present).length;
  const validatedCount = state.matches.filter((m) => m.validated).length;
  const checklistDone = state.organizerChecklist.filter((c) => c.done).length;
  const checklistPercent = Math.round(
    (checklistDone / Math.max(1, state.organizerChecklist.length)) * 100,
  );

  const pouleAOptions = useMemo(
    () =>
      state.players
        .filter((p) => p.poule === 'A')
        .map((p) => {
          const club = getPlayerClub(p.id);
          return `${p.shortName} · Ch. ${p.room} (${club?.shortName ?? 'Club'})`;
        }),
    [state.players, getPlayerClub],
  );

  const pouleBOptions = useMemo(
    () =>
      state.players
        .filter((p) => p.poule === 'B')
        .map((p) => {
          const club = getPlayerClub(p.id);
          return `${p.shortName} · Ch. ${p.room} (${club?.shortName ?? 'Club'})`;
        }),
    [state.players, getPlayerClub],
  );

  const filteredMatches = useMemo(() => {
    return state.matches.filter((m) => {
      if (matchFilter === 'poules') return Boolean(m.poule);
      if (matchFilter === 'finale') return !m.poule;
      if (matchFilter === 'pending') return !m.validated;
      return true;
    });
  }, [state.matches, matchFilter]);

  const handleQuickAnnotation = (match: TournamentMatch, tag: string) => {
    const current = match.note.trim();
    const next = current.includes(tag)
      ? current
      : current.length > 0
        ? `${current} · ${tag}`
        : tag;
    updateMatchNote(match.id, next);
  };

  const handleCallMatchOnTv = (match: TournamentMatch) => {
    const hp = state.players.find((p) => p.id === match.homePlayerId);
    const ap = state.players.find((p) => p.id === match.awayPlayerId);
    const station = match.consoleStation ?? 'PS5 #1';
    announceOnTV(
      `Appel ${match.group} (${station}) : ${hp?.shortName ?? 'Dom.'} vs ${ap?.shortName ?? 'Ext.'} en Salle B2`,
    );
  };

  const handleCopyFullRecap = () => {
    const recap = buildWhatsAppTournamentRecap(state);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(recap).catch(() => {});
    }
    showToast('Bilan complet (scores + annotations + gagnants) copié pour WhatsApp !');
  };

  const handleAutoWinners = () => {
    applyAutoWinnersAndBracket();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section aria-label="Espace Organisateur" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            RÔLE ORGANISATEUR · POSTE DE COMMANDEMENT
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveScreen('tv')}
              className="font-mono text-xs text-[#E8B931] hover:underline"
            >
              Ouvrir TV Salle B2
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('roles')}
              className="font-mono text-xs text-[#9AA6B8] hover:text-[#F4F6F9]"
            >
              Changer de rôle →
            </button>
          </div>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Smart Organizer · VOLÉE 94 #{state.editionNumber ?? 1}
        </h1>
        <p className="font-body text-xs text-[#9AA6B8] max-w-2xl">
          Pilote toute la soirée en quelques gestes : alertes automatiques, planning consoles, arbitrage, scores, walkout TV, bilan et duplication d&apos;édition.
        </p>
      </section>

      {/* Proactive Organizer Alerts (Idle Console, Long Wait, Absent Scheduled, Open Incidents) */}
      {alerts.length > 0 && (
        <section
          aria-label="Alertes proactives Smart Organizer"
          className="rounded-xl border border-[#E8B931]/50 bg-[#E8B931]/10 p-4 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#E8B931]">
              ⚡ ALERTES AUTOMATIQUES ({alerts.length})
            </span>
            <span className="font-mono text-[10px] text-[#C8D1DF]">
              Détection en direct des retards &amp; postes inutilisés
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {alerts.map((al) => (
              <div
                key={al.id}
                className="bg-[#0A0D12]/90 border border-[#252E3D] rounded-lg p-3 flex items-start justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <p className="font-mono text-xs font-bold text-[#F4F6F9]">{al.title}</p>
                  <p className="font-body text-[11px] text-[#9AA6B8]">{al.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (al.category === 'console_idle') {
                      applySmartSchedule();
                    } else if (al.category === 'incident_open') {
                      setOrgTab('referee');
                    } else {
                      setOrgTab('schedule');
                    }
                  }}
                  className="shrink-0 px-2.5 py-1.5 rounded bg-[#E8B931] text-[#0A0D12] font-mono text-[10px] font-bold hover:bg-[#F5CA4C]"
                >
                  Agir
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick Actions Strip */}
      <section
        aria-label="Quick Actions — Piloter la soirée"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-wrap items-center gap-2"
      >
        <span className="font-mono text-[10px] font-bold uppercase text-[#9AA6B8] mr-1">
          QUICK ACTIONS :
        </span>
        {nextUpcomingMatch && (
          <button
            type="button"
            onClick={() => {
              triggerPlayerWalkout(nextUpcomingMatch.id);
              setActiveScreen('tv');
            }}
            className="px-3 py-1.5 rounded bg-[#E8B931] text-[#0A0D12] font-mono text-[11px] font-bold hover:bg-[#F5CA4C]"
          >
            Lancer Walkout TV
          </button>
        )}
        <button
          type="button"
          onClick={applySmartSchedule}
          className="px-3 py-1.5 rounded bg-[#1E9E5A] text-[#0A0D12] font-mono text-[11px] font-bold hover:bg-[#3EE089]"
        >
          Smart Scheduler
        </button>
        <button
          type="button"
          onClick={() => shiftScheduleDelay(10)}
          className="px-3 py-1.5 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-[#F4F6F9] font-mono text-[11px] font-bold"
        >
          Décaler +10 min
        </button>
        <button
          type="button"
          onClick={validateAllFinishedMatches}
          className="px-3 py-1.5 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#3EE089] text-[#F4F6F9] font-mono text-[11px] font-bold"
        >
          Valider terminés
        </button>
        <button
          type="button"
          onClick={handleCopyFullRecap}
          className="px-3 py-1.5 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-[#F4F6F9] font-mono text-[11px] font-bold"
        >
          Copier WhatsApp
        </button>
      </section>

      {/* Smart Organizer Module Switcher */}
      <div role="tablist" aria-label="Modules Smart Organizer" className="flex flex-wrap gap-2">
        {(
          [
            { id: 'scores', label: 'Scores, Gagnants & TV' },
            { id: 'schedule', label: 'Planning, Consoles & No-Show' },
            { id: 'referee', label: 'Smart Referee & Incidents' },
            { id: 'closing', label: 'WhatsApp, Replay, Bilan & Édition' },
          ] as const
        ).map((t) => {
          const active = orgTab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setOrgTab(t.id)}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold border transition-colors ${
                active
                  ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                  : 'bg-[#121720] text-[#C8D1DF] border-[#252E3D] hover:border-[#E8B931]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Active Smart Organizer Module View */}
      {orgTab !== 'scores' && <SmartOrganizerPanels tab={orgTab} />}

      {orgTab === 'scores' && (
        <>

      {/* Top Operational KPIs + Phase Selector */}
      <section aria-label="Indicateurs organisateur" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Présents</span>
            <span className="font-mono text-lg font-bold text-[#E8B931] tabular-nums">{presentCount}/8</span>
          </div>
          <button
            type="button"
            onClick={markAllPlayersPresent}
            className="w-full py-1 px-2 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-[11px] font-mono text-[#F4F6F9] transition-colors"
          >
            Pointer tous (8/8)
          </button>
        </div>

        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Scores validés</span>
            <span className="font-mono text-lg font-bold text-[#3EE089] tabular-nums">
              {validatedCount}/{state.matches.length}
            </span>
          </div>
          <button
            type="button"
            onClick={validateAllFinishedMatches}
            className="w-full py-1 px-2 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#3EE089] text-[11px] font-mono text-[#F4F6F9] transition-colors"
          >
            Tout valider (terminés)
          </button>
        </div>

        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col justify-between gap-2">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Phase en cours</span>
          <div className="grid grid-cols-3 gap-1">
            {(['Poules', 'Demies', 'Finale'] as const).map((ph) => {
              const active = state.phase === ph;
              return (
                <button
                  key={ph}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPhase(ph)}
                  className={`py-1 rounded text-[11px] font-mono font-bold transition-colors ${
                    active
                      ? 'bg-[#E8B931] text-[#0A0D12]'
                      : 'bg-[#0A0D12] text-[#9AA6B8] border border-[#252E3D] hover:text-white'
                  }`}
                >
                  {ph}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-3.5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Checklist soirée</span>
            <span className="font-mono text-lg font-bold text-[#F4F6F9] tabular-nums">
              {checklistDone}/{state.organizerChecklist.length}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#0A0D12] overflow-hidden">
            <div
              className="h-full bg-[#E8B931] transition-all duration-300"
              style={{ width: `${checklistPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* SECTION 1: Manage & Annotate ALL Scores */}
      <section
        aria-label="Gérer et annoter les scores"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Gérer &amp; annoter tous les scores
            </h2>
            <span className="font-body text-xs text-[#9AA6B8]">
              Modifie chaque score, change le statut, ajoute une note rapide et appelle le match sur la TV
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrer les matchs">
            {[
              { id: 'all' as MatchFilter, label: `Tous (${state.matches.length})` },
              { id: 'poules' as MatchFilter, label: 'Poules' },
              { id: 'finale' as MatchFilter, label: 'Phase finale' },
              { id: 'pending' as MatchFilter, label: 'À valider' },
            ].map((tab) => {
              const active = matchFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMatchFilter(tab.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-colors ${
                    active
                      ? 'bg-[#E8B931] text-[#0A0D12]'
                      : 'bg-[#0A0D12] text-[#9AA6B8] border border-[#252E3D] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {filteredMatches.length === 0 ? (
            <div className="p-6 rounded-lg bg-[#0A0D12] border border-[#252E3D] text-center font-body text-xs text-[#9AA6B8]">
              Aucun match dans ce filtre. Tous les matchs affichés sont déjà validés.
            </div>
          ) : (
            filteredMatches.map((m) => {
              const hp = state.players.find((p) => p.id === m.homePlayerId);
              const ap = state.players.find((p) => p.id === m.awayPlayerId);
              const hc = hp ? getPlayerClub(hp.id) : undefined;
              const ac = ap ? getPlayerClub(ap.id) : undefined;
              return (
                <article
                  key={m.id}
                  className={`bg-[#0A0D12] border rounded-lg p-4 flex flex-col gap-3 ${
                    m.validated
                      ? 'border-[#1E9E5A]/45'
                      : m.status === 'En direct'
                        ? 'border-[#E8B931]/60'
                        : 'border-[#252E3D]'
                  }`}
                >
                  {/* Top Row: Meta + Console + Status + Call on TV */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#252E3D]/70">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-bold uppercase text-[#E8B931]">
                        {m.group}
                      </span>
                      <span className="font-mono text-[11px] text-[#9AA6B8] tabular-nums">
                        {m.scheduledTime}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMatchConsole(m.id, m.consoleStation === 'PS5 #2' ? 'PS5 #1' : 'PS5 #2')
                        }
                        className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#1A212E] border border-[#252E3D] text-[#C8D1DF] hover:border-[#E8B931]"
                      >
                        {m.consoleStation ?? 'PS5 #1'}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(['À venir', 'En direct', 'Terminé'] as const).map((st) => {
                        const active = m.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setMatchStatus(m.id, st)}
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                              active
                                ? st === 'En direct'
                                  ? 'bg-[#E8B931] text-[#0A0D12]'
                                  : st === 'Terminé'
                                    ? 'bg-[#1E9E5A] text-[#0A0D12]'
                                    : 'bg-[#252E3D] text-white'
                                : 'bg-[#121720] text-[#9AA6B8] border border-[#252E3D] hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => handleCallMatchOnTv(m)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1A212E] border border-[#252E3D] hover:border-[#E8B931] text-[10px] font-mono text-[#E8B931]"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          campaign
                        </span>
                        <span>TV</span>
                      </button>
                    </div>
                  </div>

                  {/* Middle Row: Home vs Away Score Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="flex items-center justify-between md:justify-start gap-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FootballJerseyCrest clubId={hc?.id} size={32} />
                        <div className="flex flex-col min-w-0">
                          <span className="font-athletic uppercase text-lg font-extrabold text-[#F4F6F9] leading-tight truncate">
                            {hp?.shortName}
                          </span>
                          <span className="font-mono text-[10px] text-[#9AA6B8] truncate">
                            {hc?.shortName ?? 'Club'} · Ch. {hp?.room}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Retirer but ${hp?.shortName}`}
                          onClick={() => adjustMatchScore(m.id, 'H', -1)}
                          className="w-7 h-7 rounded bg-[#121720] border border-[#252E3D] hover:border-[#E8B931] font-mono text-sm text-[#F4F6F9]"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          aria-label={`Ajouter but ${hp?.shortName}`}
                          onClick={() => adjustMatchScore(m.id, 'H', 1)}
                          className="w-7 h-7 rounded bg-[#E8B931] text-[#0A0D12] font-mono font-bold text-sm"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <span className="font-mono text-2xl font-extrabold text-[#F4F6F9] tabular-nums bg-[#121720] border border-[#252E3D] px-4 py-1 rounded">
                        {m.scoreH} - {m.scoreA}
                      </span>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-2.5">
                      <div className="flex items-center gap-1 order-2 md:order-1">
                        <button
                          type="button"
                          aria-label={`Retirer but ${ap?.shortName}`}
                          onClick={() => adjustMatchScore(m.id, 'A', -1)}
                          className="w-7 h-7 rounded bg-[#121720] border border-[#252E3D] hover:border-[#E8B931] font-mono text-sm text-[#F4F6F9]"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          aria-label={`Ajouter but ${ap?.shortName}`}
                          onClick={() => adjustMatchScore(m.id, 'A', 1)}
                          className="w-7 h-7 rounded bg-[#E8B931] text-[#0A0D12] font-mono font-bold text-sm"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-2 min-w-0 order-1 md:order-2">
                        <div className="flex flex-col md:items-end min-w-0">
                          <span className="font-athletic uppercase text-lg font-extrabold text-[#F4F6F9] leading-tight truncate">
                            {ap?.shortName}
                          </span>
                          <span className="font-mono text-[10px] text-[#9AA6B8] truncate">
                            {ac?.shortName ?? 'Club'} · Ch. {ap?.room}
                          </span>
                        </div>
                        <FootballJerseyCrest clubId={ac?.id} size={32} />
                      </div>
                    </div>
                  </div>

                  {/* Quick Annotation Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#9AA6B8] mr-1">Tags rapides :</span>
                    {QUICK_ANNOTATIONS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleQuickAnnotation(m, tag)}
                        className="px-2 py-0.5 rounded bg-[#121720] border border-[#252E3D] hover:border-[#E8B931] font-mono text-[10px] text-[#C8D1DF] transition-colors"
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>

                  {/* Annotation Input + Validate */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Annotation du match ${hp?.shortName} contre ${ap?.shortName}`}
                      value={m.note}
                      onChange={(e) => updateMatchNote(m.id, e.target.value)}
                      placeholder="Annoter le match (buteurs, prolongations, TAB, incident...)"
                      className="flex-1 bg-[#121720] text-[#F4F6F9] border border-[#252E3D] rounded px-3 py-2 text-xs focus:border-[#E8B931] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => toggleMatchValidated(m.id)}
                      className={`px-4 py-2 rounded font-label text-xs font-bold transition-colors shrink-0 ${
                        m.validated
                          ? 'bg-[#1E9E5A] text-[#0A0D12]'
                          : 'bg-[#E8B931] text-[#0A0D12] hover:bg-[#F5CA4C]'
                      }`}
                    >
                      {m.validated ? 'Score validé ✓' : 'Valider le score'}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* SECTION 2: Designate Official Winners + Auto-Calculation */}
      <section
        aria-label="Noms des gagnants"
        className="bg-[#121720] border border-[#E8B931]/40 rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Noms des gagnants &amp; Tableau officiel
            </h2>
            <span className="font-body text-xs text-[#9AA6B8]">
              Synchronisé avec l’Affiche du Champion, le Grand Écran TV et le récap WhatsApp
            </span>
          </div>
          <button
            type="button"
            onClick={handleAutoWinners}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#E8B931] text-[#0A0D12] clip-angle-60 text-xs font-bold hover:bg-[#F5CA4C] transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>Calculer automatiquement</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-semibold text-[#9AA6B8]">
              Vainqueur Poule A
            </span>
            <select
              value={pouleAOptions.includes(state.pouleAWinner) ? state.pouleAWinner : pouleAOptions[0]}
              onChange={(e) => setPouleWinner('A', e.target.value)}
              className="bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-3 py-2 text-sm focus:border-[#E8B931] focus:outline-none"
            >
              {pouleAOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-semibold text-[#9AA6B8]">
              Vainqueur Poule B
            </span>
            <select
              value={pouleBOptions.includes(state.pouleBWinner) ? state.pouleBWinner : pouleBOptions[0]}
              onChange={(e) => setPouleWinner('B', e.target.value)}
              className="bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-3 py-2 text-sm focus:border-[#E8B931] focus:outline-none"
            >
              {pouleBOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-mono text-[11px] font-semibold text-[#E8B931]">
            Grand Champion Édition #1 (Affiché sur l’affiche officielle)
          </span>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              placeholder="Ex. Alex_204 · Ch. 204"
              value={champDraft}
              onChange={(e) => setChampDraft(e.target.value)}
              className="flex-1 bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-3 py-2 text-sm focus:border-[#E8B931] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => publishChampion(champDraft)}
              className="px-4 py-2 bg-[#E8B931] text-[#0A0D12] font-label text-xs font-bold rounded hover:bg-[#F5CA4C] shrink-0"
            >
              Publier le champion
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('champion')}
              className="px-3.5 py-2 bg-[#1A212E] border border-[#252E3D] hover:border-[#E8B931] text-[#F4F6F9] font-label text-xs font-semibold rounded shrink-0"
            >
              Voir l’affiche
            </button>
          </div>
        </label>
      </section>

      {/* SECTION 3: Organizer Time-Savers (TV Broadcast + Checklist + Vault + Export) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Live TV Broadcast Banner Control */}
        <section
          aria-label="Annonce en direct sur la TV"
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Bandeau TV Salle B2
            </h2>
            {state.tvAnnouncement && (
              <button
                type="button"
                onClick={clearTvAnnouncement}
                className="font-mono text-[11px] text-[#9AA6B8] hover:text-red-400"
              >
                Effacer bandeau
              </button>
            )}
          </div>

          {state.tvAnnouncement && (
            <div className="p-2.5 rounded bg-[#E8B931]/15 border border-[#E8B931]/40 font-mono text-xs text-[#E8B931]">
              Diffusé : {state.tvAnnouncement}
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Message à afficher sur la TV"
              value={tvDraft}
              onChange={(e) => setTvDraft(e.target.value)}
              placeholder="Écrire une annonce personnalisée pour la TV..."
              className="flex-1 bg-[#0A0D12] text-[#F4F6F9] border border-[#252E3D] rounded px-3 py-2 text-xs focus:border-[#E8B931] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!tvDraft.trim()) {
                  showToast('Saisis un message avant de diffuser');
                  return;
                }
                announceOnTV(tvDraft.trim());
                setTvDraft('');
              }}
              className="px-3.5 py-2 bg-[#E8B931] text-[#0A0D12] rounded font-label text-xs font-bold shrink-0"
            >
              Diffuser
            </button>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">
              Messages prêts en 1 clic
            </span>
            {QUICK_TV_BANNERS.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => announceOnTV(msg)}
                className="w-full text-left px-3 py-2 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-xs text-[#C8D1DF] flex items-center justify-between gap-2 transition-colors"
              >
                <span className="truncate">{msg}</span>
                <span className="material-symbols-outlined text-[15px] text-[#E8B931] shrink-0" aria-hidden="true">
                  send
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Interactive Evening Checklist */}
        <section
          aria-label="Checklist de soirée organisateur"
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Checklist de soirée
            </h2>
            <span className="font-mono text-xs font-bold text-[#E8B931] tabular-nums">
              {checklistPercent} %
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {state.organizerChecklist.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.done}
                onClick={() => toggleChecklistItem(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border flex items-center justify-between gap-3 transition-colors ${
                  item.done
                    ? 'bg-[#1E9E5A]/10 border-[#1E9E5A]/40 text-[#9AA6B8]'
                    : 'bg-[#0A0D12] border-[#252E3D] hover:border-[#E8B931] text-[#F4F6F9]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`material-symbols-outlined text-[18px] shrink-0 ${
                      item.done ? 'text-[#3EE089]' : 'text-[#526075]'
                    }`}
                    aria-hidden="true"
                  >
                    {item.done ? 'check_box' : 'check_box_outline_blank'}
                  </span>
                  <span className={`font-body text-xs ${item.done ? 'line-through' : ''}`}>
                    {item.label}
                  </span>
                </div>
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#121720] border border-[#252E3D] text-[#9AA6B8] shrink-0">
                  {item.phase}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* SECTION 4: Quick Workflow & Post-Event Actions */}
      <section
        aria-label="Raccourcis pratiques organisateur"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
      >
        <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
          Raccourcis pratiques &amp; Clôture
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={handleCopyFullRecap}
            className="p-3 rounded-lg bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-left flex flex-col gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] text-[#E8B931]" aria-hidden="true">
              content_copy
            </span>
            <span className="font-label text-xs font-bold text-[#F4F6F9]">Copier bilan WhatsApp</span>
            <span className="font-mono text-[10px] text-[#9AA6B8]">Scores, notes &amp; gagnants</span>
          </button>

          <button
            type="button"
            onClick={() => {
              revealClue(2);
              revealClue(3);
            }}
            className="p-3 rounded-lg bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-left flex flex-col gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] text-[#E8B931]" aria-hidden="true">
              vpn_key
            </span>
            <span className="font-label text-xs font-bold text-[#F4F6F9]">Débloquer indices #2 &amp; #3</span>
            <span className="font-mono text-[10px] text-[#9AA6B8]">Coffre Mystère secret</span>
          </button>

          <button
            type="button"
            onClick={toggleVaultOpen}
            className="p-3 rounded-lg bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] text-left flex flex-col gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] text-[#E8B931]" aria-hidden="true">
              {state.vaultOpen ? 'lock' : 'lock_open'}
            </span>
            <span className="font-label text-xs font-bold text-[#F4F6F9]">
              {state.vaultOpen ? 'Reverrouiller le Coffre' : 'Déverrouiller le Coffre'}
            </span>
            <span className="font-mono text-[10px] text-[#9AA6B8]">Révélation en salle B2</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen('sondage')}
            className="p-3 rounded-lg bg-[#13221C] border border-[#1E9E5A]/50 hover:border-[#E8B931] text-left flex flex-col gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px] text-[#3EE089]" aria-hidden="true">
              rate_review
            </span>
            <span className="font-label text-xs font-bold text-[#F4F6F9]">Bilan &amp; Sondage Éd. #2</span>
            <span className="font-mono text-[10px] text-[#3EE089]">
              {state.improvementProposals.length} idées proposées
            </span>
          </button>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
