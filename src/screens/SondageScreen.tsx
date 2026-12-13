import React, { useMemo, useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import type { ProposalCategory, SurveyResponse } from '../types/tournament';
import {
  computeSurveySummary,
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  SLOT_OPTIONS,
} from '../utils/tournamentOpsLogic';

const PROPOSAL_CATEGORIES: ProposalCategory[] = [
  'Organisation & Horaires',
  'Matériel & Consoles',
  'Ambiance & TV',
  'Format & Règles',
  'Stand BDE & Snacks',
];

const ROLE_OPTIONS: SurveyResponse['role'][] = [
  'Joueur',
  'Spectateur',
  'Arbitre',
  'Organisateur',
  'Vendeur BDE',
];

export function SondageScreen() {
  const {
    state,
    activePlayer,
    submitSurveyFeedback,
    upvoteProposal,
    cycleProposalStatus,
    showToast,
  } = useTournament();

  const [author, setAuthor] = useState(activePlayer.pseudo);
  const [role, setRole] = useState<SurveyResponse['role']>('Joueur');
  const [rating, setRating] = useState<number>(5);
  const [preferredFormat, setPreferredFormat] =
    useState<SurveyResponse['preferredFormat']>('16 joueurs · 4 poules');
  const [preferredSlot, setPreferredSlot] =
    useState<SurveyResponse['preferredSlot']>('Vendredi 20h30');
  const [preferredHalfDuration, setPreferredHalfDuration] =
    useState<SurveyResponse['preferredHalfDuration']>('5 min');
  const [comment, setComment] = useState('');

  const [proposalCategory, setProposalCategory] =
    useState<ProposalCategory>('Organisation & Horaires');
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalDetails, setProposalDetails] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedBanner, setSubmittedBanner] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<ProposalCategory | 'Toutes'>('Toutes');

  const summary = useMemo(
    () => computeSurveySummary(state.surveyResponses, state.improvementProposals),
    [state.surveyResponses, state.improvementProposals],
  );

  const visibleProposals = useMemo(() => {
    if (categoryFilter === 'Toutes') return summary.topProposals;
    return summary.topProposals.filter((p) => p.category === categoryFilter);
  }, [summary.topProposals, categoryFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setFormError('Choisis une note entre 1 et 5 étoiles.');
      return;
    }
    if (!comment.trim() && !proposalTitle.trim()) {
      setFormError('Ajoute au moins un avis ou une piste d’amélioration pour aider l’équipe Édition #2.');
      return;
    }

    setFormError(null);
    submitSurveyFeedback({
      author,
      role,
      rating,
      preferredFormat,
      preferredSlot,
      preferredHalfDuration,
      comment,
      proposalCategory,
      proposalTitle,
      proposalDetails,
    });
    setComment('');
    setProposalTitle('');
    setProposalDetails('');
    setSubmittedBanner(true);
  };

  const handleCopyBilan = () => {
    const topFormat = [...summary.formatStats].sort((a, b) => b.count - a.count)[0];
    const topSlot = [...summary.slotStats].sort((a, b) => b.count - a.count)[0];
    const lines = [
      `📋 BILAN & PISTES D'AMÉLIORATION — RESIDENCE CUP ÉDITION #1`,
      `⭐ Note moyenne : ${summary.averageRating}/5 (${summary.totalResponses} réponses)`,
      `🎮 Format #1 souhaité : ${topFormat?.label ?? '—'} (${topFormat?.percent ?? 0}%)`,
      `🕒 Créneau #1 souhaité : ${topSlot?.label ?? '—'} (${topSlot?.percent ?? 0}%)`,
      '',
      '💡 TOP PROPOSITIONS POUR L’ÉDITION #2 :',
      ...summary.topProposals.slice(0, 6).map(
        (p, idx) => `${idx + 1}. [${p.status}] ${p.title} (${p.votes} votes · ${p.category})`,
      ),
    ];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    }
    showToast('Bilan du sondage & propositions copié pour l’équipe !');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section aria-label="Sondage de fin de tournoi et améliorations" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#1E9E5A] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            CLÔTURE &amp; SONDAGE · ÉDITION #2
          </span>
          <span className="font-mono text-xs text-[#E8B931] tabular-nums">
            {summary.totalResponses} avis · {summary.averageRating.toFixed(1)} / 5 ★
          </span>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Sondage &amp; Pistes d’amélioration
        </h1>
        <p className="font-body text-xs text-[#9AA6B8] max-w-2xl">
          Merci d’avoir participé à la Residence Cup ! Donne ta note, vote sur le format de la prochaine édition et propose des améliorations concrètes pour la suite.
        </p>
      </section>

      {/* Live KPI Summary Strip */}
      <section aria-label="Résultats globaux du sondage" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Note globale</span>
          <span className="font-mono text-2xl font-extrabold text-[#E8B931] tabular-nums">
            {summary.averageRating.toFixed(1)} / 5
          </span>
        </div>
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Participants sondés</span>
          <span className="font-mono text-2xl font-extrabold text-[#F4F6F9] tabular-nums">
            {summary.totalResponses}
          </span>
        </div>
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Pistes proposées</span>
          <span className="font-mono text-2xl font-extrabold text-[#3EE089] tabular-nums">
            {state.improvementProposals.length}
          </span>
        </div>
        <div className="bg-[#121720] border border-[#252E3D] rounded-xl p-4 flex flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase text-[#9AA6B8]">Retenues Éd. #2</span>
          <span className="font-mono text-2xl font-extrabold text-[#E8B931] tabular-nums">
            {state.improvementProposals.filter((p) => p.status === 'Retenu Éd. #2').length}
          </span>
        </div>
      </section>

      {/* Main Two-Column Grid: Survey Form + Live Poll Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Survey & Proposal Submission Form */}
        <form
          onSubmit={handleSubmit}
          aria-label="Formulaire de sondage et proposition"
          className="lg:col-span-7 bg-[#121720] border border-[#E8B931]/35 rounded-xl p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Donner mon avis &amp; proposer une idée
            </h2>
            <span className="font-mono text-[10px] text-[#9AA6B8]">~1 min</span>
          </div>

          {submittedBanner && (
            <div
              role="status"
              className="p-3 rounded-lg bg-[#1E9E5A]/15 border border-[#1E9E5A]/45 text-xs text-[#3EE089] font-medium"
            >
              Merci ! Ton retour a été ajouté aux statistiques en direct ci-contre.
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-xs text-red-300 font-medium"
            >
              {formError}
            </div>
          )}

          {/* Author & Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Ton pseudo (ou Anonyme)</span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex. Alex_204"
                className="bg-[#0A0D12] border border-[#252E3D] rounded px-3 py-2 text-sm text-[#F4F6F9] focus:border-[#E8B931] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Ton rôle ce soir</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as SurveyResponse['role'])}
                className="bg-[#0A0D12] border border-[#252E3D] rounded px-3 py-2 text-sm text-[#F4F6F9] focus:border-[#E8B931] focus:outline-none"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* 1-5 Star Rating */}
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] text-[#9AA6B8]">
              Note globale de la soirée ({rating}/5)
            </span>
            <div className="flex items-center gap-2" role="group" aria-label="Note sur 5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= rating;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} étoile${star > 1 ? 's' : ''}`}
                    aria-pressed={star === rating}
                    onClick={() => setRating(star)}
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${
                      active
                        ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                        : 'bg-[#0A0D12] text-[#526075] border-[#252E3D] hover:border-[#E8B931]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px] filled" aria-hidden="true">
                      star
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Poll Question 1: Format */}
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] text-[#9AA6B8]">
              Format préféré pour la prochaine édition
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FORMAT_OPTIONS.map((opt) => {
                const active = preferredFormat === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPreferredFormat(opt)}
                    className={`px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                        : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D] hover:border-[#E8B931]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Poll Question 2 & 3: Slot + Half Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Meilleur créneau</span>
              <select
                value={preferredSlot}
                onChange={(e) => setPreferredSlot(e.target.value as SurveyResponse['preferredSlot'])}
                className="bg-[#0A0D12] border border-[#252E3D] rounded px-3 py-2 text-xs text-[#F4F6F9] focus:border-[#E8B931] focus:outline-none"
              >
                {SLOT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-[#9AA6B8]">Durée mi-temps idéale</span>
              <div className="grid grid-cols-3 gap-1.5">
                {DURATION_OPTIONS.map((d) => {
                  const active = preferredHalfDuration === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPreferredHalfDuration(d)}
                      className={`py-2 rounded border font-mono text-xs font-bold transition-colors ${
                        active
                          ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                          : 'bg-[#0A0D12] text-[#C8D1DF] border-[#252E3D]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* General Feedback Comment */}
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[11px] text-[#9AA6B8]">
              Ce que tu as aimé / retour rapide
            </span>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ex. Ambiance top en Salle B2, le tirage en direct était super fluide..."
              className="bg-[#0A0D12] border border-[#252E3D] rounded px-3 py-2 text-xs text-[#F4F6F9] focus:border-[#E8B931] focus:outline-none"
            />
          </label>

          {/* Improvement Proposal Box */}
          <div className="p-4 rounded-lg bg-[#0A0D12] border border-[#252E3D] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase text-[#E8B931]">
                Proposer une piste d’amélioration (Édition #2)
              </span>
              <span className="font-mono text-[10px] text-[#9AA6B8]">Votable par tous</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] text-[#9AA6B8]">Catégorie</span>
                <select
                  value={proposalCategory}
                  onChange={(e) => setProposalCategory(e.target.value as ProposalCategory)}
                  className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-2 text-xs text-[#F4F6F9]"
                >
                  {PROPOSAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-mono text-[10px] text-[#9AA6B8]">Titre de la proposition</span>
                <input
                  type="text"
                  value={proposalTitle}
                  onChange={(e) => setProposalTitle(e.target.value)}
                  placeholder="Ex. Ajouter un 2e écran dans le couloir"
                  className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-2 text-xs text-[#F4F6F9]"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] text-[#9AA6B8]">Détail concret (optionnel)</span>
              <input
                type="text"
                value={proposalDetails}
                onChange={(e) => setProposalDetails(e.target.value)}
                placeholder="Comment ça améliorerait la prochaine soirée ?"
                className="bg-[#121720] border border-[#252E3D] rounded px-2.5 py-2 text-xs text-[#F4F6F9]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-[#E8B931] text-[#0A0D12] clip-angle-60 font-label text-sm font-extrabold hover:bg-[#F5CA4C] transition-colors inline-flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              send
            </span>
            <span>Envoyer mon avis &amp; ma proposition</span>
          </button>
        </form>

        {/* Live Poll Distributions */}
        <section
          aria-label="Tendances des votes en direct"
          className="lg:col-span-5 bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Tendances Édition #2
            </h2>
            <button
              type="button"
              onClick={handleCopyBilan}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0A0D12] border border-[#252E3D] hover:border-[#E8B931] font-mono text-[11px] text-[#E8B931]"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                content_copy
              </span>
              <span>Copier bilan</span>
            </button>
          </div>

          {/* Format Distribution */}
          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-[11px] uppercase text-[#9AA6B8]">Format souhaité</span>
            {summary.formatStats.map((opt) => (
              <div key={opt.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-body text-[#F4F6F9]">{opt.label}</span>
                  <span className="font-mono font-bold text-[#E8B931] tabular-nums">
                    {opt.percent}% ({opt.count})
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#0A0D12] overflow-hidden">
                  <div
                    className="h-full bg-[#E8B931] transition-all duration-300"
                    style={{ width: `${opt.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Slot Distribution */}
          <div className="flex flex-col gap-2.5 pt-3 border-t border-[#252E3D]">
            <span className="font-mono text-[11px] uppercase text-[#9AA6B8]">Créneau préféré</span>
            {summary.slotStats.map((opt) => (
              <div key={opt.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-body text-[#F4F6F9]">{opt.label}</span>
                  <span className="font-mono font-bold text-[#3EE089] tabular-nums">
                    {opt.percent}% ({opt.count})
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#0A0D12] overflow-hidden">
                  <div
                    className="h-full bg-[#1E9E5A] transition-all duration-300"
                    style={{ width: `${opt.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Recent Comments */}
          <div className="flex flex-col gap-2 pt-3 border-t border-[#252E3D]">
            <span className="font-mono text-[11px] uppercase text-[#9AA6B8]">
              Derniers retours ({state.surveyResponses.length})
            </span>
            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
              {state.surveyResponses.map((r) => (
                <div
                  key={r.id}
                  className="p-2.5 rounded-lg bg-[#0A0D12] border border-[#252E3D] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-bold text-[#F4F6F9]">
                      {r.author} · <span className="text-[#9AA6B8] font-normal">{r.role}</span>
                    </span>
                    <span className="font-mono text-xs text-[#E8B931]">{'★'.repeat(r.rating)}</span>
                  </div>
                  {r.comment && (
                    <p className="font-body text-xs text-[#C8D1DF] leading-snug">{r.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Improvement Proposals Backlog (Upvotable + Organizer Triage) */}
      <section
        aria-label="Pistes d'amélioration proposées"
        className="bg-[#121720] border border-[#252E3D] rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col">
            <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
              Boîte à idées &amp; Pistes d’amélioration
            </h2>
            <span className="font-body text-xs text-[#9AA6B8]">
              Vote pour les idées les plus utiles ; les organisateurs peuvent passer leur statut en « Retenu Éd. #2 »
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['Toutes', ...PROPOSAL_CATEGORIES] as const).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#E8B931] text-[#0A0D12]'
                      : 'bg-[#0A0D12] text-[#9AA6B8] border border-[#252E3D] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleProposals.map((prop) => (
            <article
              key={prop.id}
              className="bg-[#0A0D12] border border-[#252E3D] rounded-lg p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono text-[10px] uppercase text-[#9AA6B8] bg-[#121720] border border-[#252E3D] px-2 py-0.5 rounded">
                    {prop.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleProposalStatus(prop.id)}
                    title="Cliquer pour changer le statut (Organisateur)"
                    className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded transition-colors ${
                      prop.status === 'Retenu Éd. #2'
                        ? 'bg-[#1E9E5A]/20 text-[#3EE089] border border-[#1E9E5A]/45'
                        : prop.status === 'Déjà en place'
                          ? 'bg-[#E8B931]/20 text-[#E8B931] border border-[#E8B931]/45'
                          : 'bg-[#1A212E] text-[#C8D1DF] border border-[#252E3D]'
                    }`}
                  >
                    {prop.status}
                  </button>
                </div>

                <h3 className="font-label text-sm font-bold text-[#F4F6F9] leading-snug">
                  {prop.title}
                </h3>
                <p className="font-body text-xs text-[#9AA6B8] leading-relaxed">{prop.details}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#252E3D]">
                <span className="font-mono text-[11px] text-[#9AA6B8]">
                  Par {prop.author} ({prop.role})
                </span>
                <button
                  type="button"
                  aria-pressed={Boolean(prop.upvotedByMe)}
                  onClick={() => upvoteProposal(prop.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-mono text-xs font-bold transition-colors ${
                    prop.upvotedByMe
                      ? 'bg-[#E8B931] text-[#0A0D12]'
                      : 'bg-[#121720] text-[#F4F6F9] border border-[#252E3D] hover:border-[#E8B931]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    thumb_up
                  </span>
                  <span className="tabular-nums">{prop.votes}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
