import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { useCloudSync } from '../context/CloudSyncContext';
import {
  buildWhatsAppTemplate,
  generateEventReport,
  runSmartRefereeAudit,
  type WhatsAppTemplateKind,
} from '../utils/smartOrganizerLogic';
import type { ConsoleStation, TournamentIncident } from '../types/tournament';

export type SmartOrgTab = 'schedule' | 'referee' | 'closing';

export function SmartOrganizerPanels({ tab }: { tab: SmartOrgTab }) {
  const {
    state,
    applySmartSchedule,
    shiftScheduleDelay,
    setConsoleStatus,
    addExtraConsole,
    applyNoShowForfeit,
    replaceNoShowPlayer,
    togglePlayerPresence,
    triggerPlayerWalkout,
    announceOnTV,
    setActiveScreen,
    toggleMatchValidated,
    adjustMatchScore,
    setMatchConsole,
    addIncident,
    resolveIncident,
    startNextEdition,
    showToast,
  } = useTournament();

  const { openDrawer } = useCloudSync();

  // No-show replacement selection state
  const [replacementByMatch, setReplacementByMatch] = useState<Record<string, string>>({});

  // Incident form state
  const [incidentMatchId, setIncidentMatchId] = useState(state.matches[0]?.id ?? 'm1');
  const [incidentType, setIncidentType] = useState<TournamentIncident['type']>('Déconnexion');
  const [incidentDesc, setIncidentDesc] = useState('');

  // WhatsApp Assistant state
  const [waKind, setWaKind] = useState<WhatsAppTemplateKind>('next-match');

  // Replay filter
  const [replayFilter, setReplayFilter] = useState<'all' | 'match' | 'walkout' | 'incident' | 'moment' | 'system'>('all');

  const consoles = state.consoles ?? [];
  const incidents = state.incidents ?? [];
  const timeline = state.timeline ?? [];
  const editionNum = state.editionNumber ?? 1;

  const nextMatch = useMemo(
    () =>
      state.matches.find((m) => m.status === 'À venir') ??
      state.matches.find((m) => m.status === 'En direct') ??
      state.matches[0],
    [state.matches],
  );

  const refereeIssues = useMemo(() => runSmartRefereeAudit(state), [state]);
  const eventReport = useMemo(() => generateEventReport(state), [state]);
  const waText = useMemo(() => buildWhatsAppTemplate(waKind, state), [waKind, state]);

  const presentPlayers = state.players.filter((p) => p.present);
  const absentPlayers = state.players.filter((p) => !p.present);

  const copyText = (text: string, label: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(label);
  };

  const handleNextMatchAlert = () => {
    if (!nextMatch) return;
    const hp = state.players.find((p) => p.id === nextMatch.homePlayerId);
    const ap = state.players.find((p) => p.id === nextMatch.awayPlayerId);
    const station = nextMatch.consoleStation ?? 'PS5 #1';
    announceOnTV(
      `PROCHAIN MATCH (${nextMatch.scheduledTime} · ${station}) : ${hp?.shortName ?? 'Dom.'} (Ch. ${hp?.room ?? '?'}) vs ${ap?.shortName ?? 'Ext.'} (Ch. ${ap?.room ?? '?'})`,
    );
    copyText(buildWhatsAppTemplate('next-match', state), 'Alerte TV envoyée + appel WhatsApp copié !');
  };

  if (tab === 'schedule') {
    const nextHome = nextMatch ? state.players.find((p) => p.id === nextMatch.homePlayerId) : undefined;
    const nextAway = nextMatch ? state.players.find((p) => p.id === nextMatch.awayPlayerId) : undefined;

    return (
      <div className="flex flex-col gap-5">
        {/* Next Match Alert + Smart Scheduler + Delay Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Next Match Alert & TV Walkout */}
          <section
            aria-label="Next Match Alert et Walkout TV"
            className="bg-[#121720] border border-[#E8B931]/40 rounded-xl p-5 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
                  NEXT MATCH ALERT · PLAYER WALKOUT
                </span>
                <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                  Prévenir les prochains joueurs
                </h2>
              </div>
              {nextMatch && (
                <span className="font-mono text-xs font-bold text-[#E8B931] tabular-nums">
                  {nextMatch.scheduledTime} · {nextMatch.consoleStation ?? 'PS5 #1'}
                </span>
              )}
            </div>

            {nextMatch ? (
              <div className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5 flex flex-col gap-1">
                <p className="font-mono text-[11px] text-[#9AA6B8]">{nextMatch.group}</p>
                <p className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                  {nextHome?.shortName} (Ch. {nextHome?.room}) VS {nextAway?.shortName} (Ch. {nextAway?.room})
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#9AA6B8]">Aucun match à venir.</p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleNextMatchAlert}
                className="flex-1 px-3 py-2.5 bg-[#E8B931] text-[#0A0D12] clip-angle-60 font-bold text-xs hover:bg-[#F5CA4C]"
              >
                Alerte TV + Copier appel WhatsApp
              </button>
              {nextMatch && (
                <button
                  type="button"
                  onClick={() => {
                    triggerPlayerWalkout(nextMatch.id);
                    setActiveScreen('tv');
                  }}
                  className="px-3.5 py-2.5 bg-[#1E9E5A] text-[#0A0D12] rounded font-bold text-xs hover:bg-[#3EE089]"
                >
                  Lancer Walkout TV →
                </button>
              )}
            </div>
          </section>

          {/* Smart Scheduler & Delay Manager */}
          <section
            aria-label="Smart Scheduler et Delay Manager"
            className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
          >
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#3EE089]">
                SMART SCHEDULER & DELAY MANAGER
              </span>
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                Planning automatique & gestion des retards
              </h2>
            </div>

            <button
              type="button"
              onClick={applySmartSchedule}
              className="w-full py-2.5 px-4 bg-[#1E9E5A] text-[#0A0D12] clip-angle-60 font-bold text-xs hover:bg-[#3EE089]"
            >
              Auto-planifier les matchs à venir sur consoles disponibles
            </button>

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">
                Décaler tous les matchs à venir (Delay Manager)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {([-5, 5, 10, 15] as const).map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => shiftScheduleDelay(delta)}
                    className="py-2 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] font-mono text-xs font-bold text-[#F4F6F9]"
                  >
                    {delta > 0 ? `+${delta} min` : `${delta} min`}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Console Manager */}
        <section
          aria-label="Console Manager"
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
                CONSOLE MANAGER
              </span>
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                Postes de jeu disponibles ({consoles.length})
              </h2>
            </div>
            {!consoles.some((c) => c.id === 'PS5 #3') && (
              <button
                type="button"
                onClick={addExtraConsole}
                className="px-3 py-1.5 rounded bg-[#0A0D12] border border-[#E8B931]/50 hover:bg-[#E8B931] hover:text-[#0A0D12] font-mono text-xs font-bold text-[#E8B931]"
              >
                + Ajouter PS5 #3
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {consoles.map((station) => {
              const liveOnStation = state.matches.find(
                (m) => m.status === 'En direct' && m.consoleStation === station.id,
              );
              const isIdleWarn = station.status === 'Disponible' && !liveOnStation && station.idleMinutes >= 8;
              return (
                <div
                  key={station.id}
                  className={`rounded-lg border p-4 flex flex-col gap-3 ${
                    isIdleWarn
                      ? 'bg-[#E8B931]/10 border-[#E8B931]'
                      : 'bg-[#0A0D12] border-[#252E3D]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9]">
                        {station.id}
                      </p>
                      <p className="font-mono text-[10px] text-[#9AA6B8]">{station.label}</p>
                    </div>
                    <span
                      className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                        station.status === 'Disponible'
                          ? 'bg-[#1E9E5A]/20 text-[#3EE089]'
                          : station.status === 'En match'
                            ? 'bg-[#E8B931]/20 text-[#E8B931]'
                            : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {station.status}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] text-[#C8D1DF]">
                    {liveOnStation
                      ? `En cours : ${liveOnStation.group}`
                      : isIdleWarn
                        ? `⚠ Poste inutilisé depuis ${station.idleMinutes} min`
                        : 'Prêt pour le prochain match'}
                  </p>

                  <div className="grid grid-cols-3 gap-1">
                    {(['Disponible', 'En match', 'Hors service'] as ConsoleStation['status'][]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setConsoleStatus(station.id, st)}
                        className={`py-1 px-1.5 rounded font-mono text-[10px] font-semibold border ${
                          station.status === st
                            ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                            : 'bg-[#121720] text-[#9AA6B8] border-[#252E3D] hover:text-white'
                        }`}
                      >
                        {st === 'Hors service' ? 'HS' : st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* No-show Manager */}
        <section
          aria-label="No-show Manager"
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
              NO-SHOW MANAGER
            </span>
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Gérer les absents & désistements ({absentPlayers.length} absent{absentPlayers.length > 1 ? 's' : ''})
            </h2>
          </div>

          {absentPlayers.length === 0 ? (
            <p className="font-mono text-xs text-[#3EE089] bg-[#1E9E5A]/10 border border-[#1E9E5A]/30 rounded-lg p-3">
              Aucun absent : les 8 résidents sont pointés présents en Salle B2 ✓
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {absentPlayers.map((abs) => {
                const pendingMatch = state.matches.find(
                  (m) =>
                    m.status !== 'Terminé' &&
                    (m.homePlayerId === abs.id || m.awayPlayerId === abs.id),
                );
                const side: 'H' | 'A' =
                  pendingMatch && pendingMatch.homePlayerId === abs.id ? 'H' : 'A';
                const selectedRep =
                  (pendingMatch && replacementByMatch[pendingMatch.id]) || presentPlayers[0]?.id || '';

                return (
                  <div
                    key={abs.id}
                    className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-athletic uppercase text-xl font-extrabold text-[#F4F6F9]">
                        {abs.shortName} · {abs.pseudo} (Ch. {abs.room})
                      </p>
                      <p className="font-mono text-xs text-[#9AA6B8]">
                        {pendingMatch
                          ? `Programmé sur ${pendingMatch.group} (${pendingMatch.scheduledTime})`
                          : 'Aucun match actif impacté'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePlayerPresence(abs.id)}
                        className="px-3 py-1.5 rounded bg-[#1E9E5A] text-[#0A0D12] font-mono text-xs font-bold hover:bg-[#3EE089]"
                      >
                        Pointer présent
                      </button>

                      {pendingMatch && (
                        <>
                          <button
                            type="button"
                            onClick={() => applyNoShowForfeit(pendingMatch.id, side)}
                            className="px-3 py-1.5 rounded bg-red-500/20 border border-red-500/50 text-red-300 font-mono text-xs font-bold hover:bg-red-500/30"
                          >
                            Forfait 3–0
                          </button>

                          <div className="flex items-center gap-1">
                            <select
                              aria-label={`Remplaçant pour ${abs.shortName}`}
                              value={selectedRep}
                              onChange={(e) =>
                                setReplacementByMatch((prev) => ({
                                  ...prev,
                                  [pendingMatch.id]: e.target.value,
                                }))
                              }
                              className="bg-[#121720] border border-[#252E3D] rounded px-2 py-1.5 text-xs text-[#F4F6F9]"
                            >
                              {presentPlayers.map((p) => (
                                <option key={p.id} value={p.id}>
                                  Rempl. : {p.shortName}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => replaceNoShowPlayer(pendingMatch.id, side, selectedRep)}
                              className="px-2.5 py-1.5 rounded bg-[#E8B931] text-[#0A0D12] font-mono text-xs font-bold"
                            >
                              Remplacer
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (tab === 'referee') {
    return (
      <div className="flex flex-col gap-5">
        {/* Smart Referee */}
        <section
          aria-label="Smart Referee — Audit automatique des règles"
          className="bg-[#121720] border border-[#E8B931]/40 rounded-xl p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
                SMART REFEREE
              </span>
              <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
                Contrôle des règles & incohérences ({refereeIssues.length})
              </h2>
            </div>
            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded ${
                refereeIssues.length === 0
                  ? 'bg-[#1E9E5A]/20 text-[#3EE089]'
                  : 'bg-[#E8B931]/20 text-[#E8B931]'
              }`}
            >
              {refereeIssues.length === 0 ? 'Aucune incohérence ✓' : `${refereeIssues.length} point(s) à corriger`}
            </span>
          </div>

          {refereeIssues.length === 0 ? (
            <p className="font-mono text-xs text-[#3EE089] bg-[#1E9E5A]/10 border border-[#1E9E5A]/30 rounded-lg p-3">
              Toutes les règles du tournoi VOLÉE 94 sont respectées (aucune égalité en phase finale, consoles sans conflit, scores validés).
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {refereeIssues.map((issue) => (
                <div
                  key={issue.id}
                  className={`rounded-lg border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    issue.severity === 'error'
                      ? 'bg-red-500/10 border-red-500/40'
                      : 'bg-[#0A0D12] border-[#E8B931]/40'
                  }`}
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#F4F6F9]">{issue.rule}</p>
                    <p className="font-body text-xs text-[#C8D1DF] mt-0.5">{issue.detail}</p>
                  </div>
                  {issue.matchId && issue.fixType === 'validate_finished' && (
                    <button
                      type="button"
                      onClick={() => toggleMatchValidated(issue.matchId!)}
                      className="px-3 py-1.5 rounded bg-[#1E9E5A] text-[#0A0D12] font-mono text-xs font-bold shrink-0"
                    >
                      Valider le score
                    </button>
                  )}
                  {issue.matchId && issue.fixType === 'assign_console' && (
                    <button
                      type="button"
                      onClick={() => setMatchConsole(issue.matchId!, 'PS5 #2')}
                      className="px-3 py-1.5 rounded bg-[#E8B931] text-[#0A0D12] font-mono text-xs font-bold shrink-0"
                    >
                      Assigner PS5 #2
                    </button>
                  )}
                  {issue.matchId && issue.fixType === 'resolve_draw' && (
                    <button
                      type="button"
                      onClick={() => adjustMatchScore(issue.matchId!, 'H', 1)}
                      className="px-3 py-1.5 rounded bg-[#E8B931] text-[#0A0D12] font-mono text-xs font-bold shrink-0"
                    >
                      Ajouter but TAB (+1 Dom.)
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Incident Manager */}
        <section
          aria-label="Incident Manager"
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
              INCIDENT MANAGER
            </span>
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Journal des contestations & incidents ({incidents.length})
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addIncident({ matchId: incidentMatchId, type: incidentType, description: incidentDesc });
              setIncidentDesc('');
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-2.5 bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5"
          >
            <select
              aria-label="Match concerné par l'incident"
              value={incidentMatchId}
              onChange={(e) => setIncidentMatchId(e.target.value)}
              className="md:col-span-3 bg-[#121720] border border-[#252E3D] rounded px-2.5 py-2 text-xs text-[#F4F6F9]"
            >
              {state.matches.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.group} ({m.scheduledTime})
                </option>
              ))}
            </select>

            <select
              aria-label="Type d'incident"
              value={incidentType}
              onChange={(e) => setIncidentType(e.target.value as TournamentIncident['type'])}
              className="md:col-span-3 bg-[#121720] border border-[#252E3D] rounded px-2.5 py-2 text-xs text-[#F4F6F9]"
            >
              <option value="Déconnexion">Déconnexion / Manette</option>
              <option value="Contestation">Contestation score</option>
              <option value="Retard">Retard joueur</option>
              <option value="Fair-Play">Rappel Fair-Play</option>
            </select>

            <input
              type="text"
              aria-label="Description de l'incident"
              value={incidentDesc}
              onChange={(e) => setIncidentDesc(e.target.value)}
              placeholder="Ex. Manette débranchée à la 74e, reprise convenue..."
              className="md:col-span-4 bg-[#121720] border border-[#252E3D] rounded px-2.5 py-2 text-xs text-[#F4F6F9]"
            />

            <button
              type="submit"
              className="md:col-span-2 bg-[#E8B931] text-[#0A0D12] rounded font-mono text-xs font-bold py-2 px-3 hover:bg-[#F5CA4C]"
            >
              Enregistrer
            </button>
          </form>

          <div className="flex flex-col gap-2">
            {incidents.length === 0 ? (
              <p className="font-body text-xs text-[#9AA6B8]">Aucun incident enregistré ce soir.</p>
            ) : (
              incidents.map((inc) => {
                const match = state.matches.find((m) => m.id === inc.matchId);
                return (
                  <div
                    key={inc.id}
                    className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#1A212E] text-[#E8B931]">
                          {inc.type}
                        </span>
                        <span className="font-mono text-[10px] text-[#9AA6B8]">
                          {match?.group ?? 'Match'} · {inc.createdAt}
                        </span>
                      </div>
                      <p className="font-body text-xs text-[#F4F6F9] mt-0.5">{inc.description}</p>
                    </div>

                    {inc.status === 'Ouvert' ? (
                      <button
                        type="button"
                        onClick={() => resolveIncident(inc.id)}
                        className="px-3 py-1.5 rounded bg-[#1E9E5A] text-[#0A0D12] font-mono text-xs font-bold hover:bg-[#3EE089]"
                      >
                        Marquer résolu
                      </button>
                    ) : (
                      <span className="font-mono text-xs font-bold text-[#3EE089]">Résolu ✓</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    );
  }

  // tab === 'closing': WhatsApp Assistant + Tournament Replay + Event Report Generator + Edition Manager
  const filteredTimeline =
    replayFilter === 'all' ? timeline : timeline.filter((t) => t.kind === replayFilter);

  return (
    <div className="flex flex-col gap-5">
      {/* WhatsApp Assistant + Event Report Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section
          aria-label="WhatsApp Assistant"
          className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#3EE089]">
              WHATSAPP ASSISTANT
            </span>
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Messages & récapitulatifs prêts à envoyer
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'next-match', label: 'Prochain match' },
                { id: 'standings', label: 'Classement' },
                { id: 'delay', label: 'Retard planning' },
                { id: 'final-report', label: 'Bilan final' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWaKind(opt.id)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold border ${
                  waKind === opt.id
                    ? 'bg-[#1E9E5A] text-[#0A0D12] border-[#1E9E5A]'
                    : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <pre className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-3 text-xs font-mono text-[#C8D1DF] whitespace-pre-wrap max-h-48 overflow-y-auto">
            {waText}
          </pre>

          <button
            type="button"
            onClick={() => copyText(waText, 'Message WhatsApp copié !')}
            className="w-full py-2.5 bg-[#1E9E5A] text-[#0A0D12] clip-angle-60 font-bold text-xs hover:bg-[#3EE089]"
          >
            Copier ce message WhatsApp
          </button>
        </section>

        {/* Event Report Generator */}
        <section
          aria-label="Event Report Generator"
          className="bg-[#121720] border border-[#E8B931]/40 rounded-xl p-5 flex flex-col gap-3"
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
              EVENT REPORT GENERATOR
            </span>
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Bilan automatique VOLÉE 94 #{eventReport.editionNumber}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="bg-[#0A0D12] rounded p-2.5 border border-[#252E3D]">
              <p className="text-[10px] text-[#9AA6B8]">PRÉSENCE</p>
              <p className="font-bold text-[#F4F6F9] mt-0.5">
                {eventReport.attendanceCount}/{eventReport.totalPlayers} résidents
              </p>
            </div>
            <div className="bg-[#0A0D12] rounded p-2.5 border border-[#252E3D]">
              <p className="text-[10px] text-[#9AA6B8]">BUTS / MOYENNE</p>
              <p className="font-bold text-[#E8B931] mt-0.5">
                {eventReport.totalGoals} ({eventReport.avgGoalsPerMatch}/m)
              </p>
            </div>
            <div className="bg-[#0A0D12] rounded p-2.5 border border-[#252E3D]">
              <p className="text-[10px] text-[#9AA6B8]">MEILLEUR BUTEUR</p>
              <p className="font-bold text-[#F4F6F9] mt-0.5 truncate">{eventReport.topScorerLabel}</p>
            </div>
            <div className="bg-[#0A0D12] rounded p-2.5 border border-[#252E3D]">
              <p className="text-[10px] text-[#9AA6B8]">SATISFACTION</p>
              <p className="font-bold text-[#3EE089] mt-0.5">{eventReport.surveyAvgRating}/5</p>
            </div>
          </div>

          <p className="font-body text-xs text-[#C8D1DF] bg-[#0A0D12] border border-[#252E3D] rounded p-2.5">
            Piste n°1 Édition #{eventReport.editionNumber + 1} : <strong>{eventReport.topProposalTitle}</strong>
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(eventReport.formattedReport, 'Bilan final VOLÉE 94 copié !')}
              className="flex-1 py-2.5 px-3 bg-[#E8B931] text-[#0A0D12] clip-angle-60 font-bold text-xs hover:bg-[#F5CA4C]"
            >
              Copier le bilan final
            </button>
            <button
              type="button"
              onClick={() => openDrawer('sheets')}
              className="py-2.5 px-3 bg-[#0A0D12] border border-[#1E9E5A]/60 text-[#3EE089] rounded font-mono text-xs font-bold hover:bg-[#1E9E5A]/15"
            >
              Exporter vers Google Sheets
            </button>
          </div>
        </section>
      </div>

      {/* Tournament Replay (Chronology) */}
      <section
        aria-label="Tournament Replay — Chronologie complète"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8B931]">
              TOURNAMENT REPLAY
            </span>
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Chronologie complète de la soirée ({filteredTimeline.length})
            </h2>
          </div>
          <div className="flex flex-wrap gap-1">
            {(['all', 'match', 'walkout', 'incident', 'moment', 'system'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setReplayFilter(k)}
                className={`px-2 py-1 rounded font-mono text-[10px] font-bold ${
                  replayFilter === k
                    ? 'bg-[#E8B931] text-[#0A0D12]'
                    : 'bg-[#0A0D12] text-[#9AA6B8] border border-[#252E3D]'
                }`}
              >
                {k === 'all' ? 'Tout' : k}
              </button>
            ))}
          </div>
        </div>

        <ol className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
          {filteredTimeline.map((ev) => (
            <li
              key={ev.id}
              className="flex items-start gap-3 bg-[#0A0D12] border border-[#252E3D] rounded-lg px-3 py-2 text-xs"
            >
              <span className="font-mono font-bold text-[#E8B931] tabular-nums shrink-0">{ev.time}</span>
              <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-[#1A212E] text-[#9AA6B8] shrink-0">
                {ev.kind}
              </span>
              <span className="font-body text-[#F4F6F9]">{ev.label}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Edition Manager */}
      <section
        aria-label="Edition Manager — Dupliquer pour la prochaine édition"
        className="bg-[#121720] border border-[#1E9E5A]/45 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#3EE089]">
            EDITION MANAGER · VOLÉE 94
          </span>
          <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
            Archiver l’Édition #{editionNum} &amp; préparer l’Édition #{editionNum + 1}
          </h2>
          <p className="font-body text-xs text-[#9AA6B8] max-w-xl">
            Enregistre le champion et les records dans le Hall of Fame VOLÉE 94, puis duplique les consoles, le stand BDE et le format de tournoi pour repartir à zéro en 1 clic.
          </p>
        </div>
        <button
          type="button"
          onClick={startNextEdition}
          className="px-5 py-3 bg-[#1E9E5A] text-[#0A0D12] clip-angle-60 font-bold text-xs hover:bg-[#3EE089] shrink-0"
        >
          Lancer VOLÉE 94 Édition #{editionNum + 1} →
        </button>
      </section>
    </div>
  );
}
