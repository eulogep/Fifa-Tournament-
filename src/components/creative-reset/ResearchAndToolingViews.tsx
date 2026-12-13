import React, { useMemo, useState } from 'react';
import {
  ARTISTIC_REFERENCES,
  AUDIOVISUAL_CAMPAIGN,
  GITHUB_REPO_AUDITS,
  TOOLBOX_HIGH_IMPACT,
  VALIDATION_CRITERIA,
} from '../../data/creativeResetData';
import {
  filterReferences,
  summarizeValidationHypotheses,
} from '../../utils/creativeResetLogic';
import { useTournament } from '../../context/TournamentContext';

export function ReferencesLibraryView() {
  const [category, setCategory] = useState<string>('Tous');
  const [query, setQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string>(ARTISTIC_REFERENCES[0].id);

  const categories = ['Tous', 'Jeu & Motion', 'Ligues Nouvelles', 'Esport & Broadcast', 'Culture & Digital'];
  const filtered = useMemo(
    () => filterReferences(ARTISTIC_REFERENCES, category, query),
    [category, query],
  );

  return (
    <section aria-label="Bibliothèque de références artistiques" className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/12 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#E8B931]">Section 3 · Recherche artistique obligatoire</p>
          <h2 className="text-3xl md:text-4xl font-extrabold font-athletic uppercase tracking-tight mt-1">
            Bibliothèque de références football gaming & studios
          </h2>
          <p className="text-sm text-[#9AA6B8] mt-2 leading-relaxed">
            Analyse structurée des systèmes visuels professionnels (EA Sports FC, BUCK, Uncommon, Studio Gundar, Studio Frazer, Further, Territory Studio, Summa, BDA Creative, Framer Gallery) pour en extraire des principes applicables sans jamais copier d’assets protégés.
          </p>
        </div>
        <div className="w-full md:w-72">
          <label htmlFor="ref-search" className="sr-only">
            Rechercher un studio ou un projet
          </label>
          <input
            id="ref-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrer studio, projet, principe..."
            className="w-full px-4 py-2.5 text-sm rounded-lg bg-[#121720] border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-[#E8B931]"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-[#E8B931] text-[#0A0D12]'
                : 'bg-[#121720] text-white/80 border border-white/10 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl p-8 bg-[#121720] border border-white/10 text-center text-sm text-[#9AA6B8]">
          Aucune référence ne correspond à « {query} ».
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((ref) => {
            const open = expandedId === ref.id;
            return (
              <article
                key={ref.id}
                className="rounded-xl bg-[#121720] border border-white/12 overflow-hidden"
              >
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#9AA6B8]">
                      {ref.studio} · {ref.category}
                    </p>
                    <h3 className="text-xl font-bold text-white">{ref.project}</h3>
                    <p className="text-sm text-[#C3CDD9] max-w-3xl">{ref.summary}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#E8B931] hover:underline whitespace-nowrap"
                    >
                      Source studio
                    </a>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setExpandedId(open ? '' : ref.id)}
                      className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white/8 hover:bg-white/15 text-white whitespace-nowrap"
                    >
                      {open ? 'Réduire l’analyse' : 'Voir les 8 axes appris'}
                    </button>
                  </div>
                </div>

                {open && (
                  <div className="px-6 pb-6 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    {[
                      { k: 'Composition & Hiérarchie', v: `${ref.composition} ${ref.hierarchy}` },
                      { k: 'Typographie', v: ref.typography },
                      { k: 'Photographie & Éclairage', v: `${ref.photography} ${ref.lightingAndTextures}` },
                      { k: 'Mouvement & Design Sonore', v: ref.motionAndSound },
                      { k: 'Joueur & Scores', v: ref.playerAndScorePresentation },
                      { k: 'Émotion & Incitation', v: ref.emotionalPull },
                    ].map((cell) => (
                      <div key={cell.k} className="p-4 rounded-lg bg-[#0A0D12] border border-white/8 space-y-1.5">
                        <p className="font-mono text-[#E8B931]">{cell.k}</p>
                        <p className="text-[#D4DCE6] leading-relaxed">{cell.v}</p>
                      </div>
                    ))}
                    <div className="md:col-span-2 p-4 rounded-lg bg-[#1A212E] border border-[#E8B931]/30 space-y-1.5">
                      <p className="font-mono text-[#E8B931]">Transposition originale dans nos 3 directions</p>
                      <p className="text-white leading-relaxed">{ref.appliedPrinciple}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function ToolboxAuditView() {
  const [verdictFilter, setVerdictFilter] = useState<'Tous' | 'À retenir' | 'Inspiration seule' | 'Non retenu'>('Tous');

  const visibleRepos = useMemo(
    () =>
      verdictFilter === 'Tous'
        ? GITHUB_REPO_AUDITS
        : GITHUB_REPO_AUDITS.filter((r) => r.verdict === verdictFilter),
    [verdictFilter],
  );

  return (
    <section aria-label="Audit boîte à outils et dépôts GitHub" className="space-y-10">
      <div className="border-b border-white/12 pb-6 max-w-3xl">
        <p className="text-xs font-mono text-[#E8B931]">Section 4 & 5 · Boîte à outils d’ingénieur & limites honnêtes</p>
        <h2 className="text-3xl md:text-4xl font-extrabold font-athletic uppercase tracking-tight mt-1">
          Audit des 10 dépôts candidats & pile artistique à fort impact
        </h2>
        <p className="text-sm text-[#9AA6B8] mt-2 leading-relaxed">
          Vérification réelle de la disponibilité publique, des droits d’assets et de la valeur ajoutée artistique — sans recommencer l’audit intégral des 392 dépôts déjà inventoriés.
        </p>
      </div>

      {/* High-Impact Creative Stack */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOOLBOX_HIGH_IMPACT.map((tool) => (
          <div key={tool.name} className="p-5 rounded-xl bg-[#121720] border border-white/12 space-y-2">
            <p className="text-xs font-mono text-[#E8B931]">{tool.role} · {tool.status}</p>
            <h3 className="text-base font-bold text-white">{tool.name}</h3>
            <p className="text-xs text-[#B6C2D1] leading-relaxed">{tool.impact}</p>
          </div>
        ))}
      </div>

      {/* 10 GitHub Candidate Repo Audit Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold text-white">Audit vérifié des 10 nouveaux dépôts GitHub</h3>
          <div className="flex flex-wrap gap-2">
            {(['Tous', 'À retenir', 'Inspiration seule', 'Non retenu'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVerdictFilter(v)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                  verdictFilter === v
                    ? 'bg-[#E8B931] text-[#0A0D12]'
                    : 'bg-[#121720] text-white/75 border border-white/12'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl overflow-hidden bg-[#121720] border border-white/12 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/12 text-[#9AA6B8] font-mono">
                <th className="py-3 px-4">Dépôt</th>
                <th className="py-3 px-4">Disponibilité</th>
                <th className="py-3 px-4">Licence & Droits</th>
                <th className="py-3 px-4">Verdict</th>
                <th className="py-3 px-4">Enseignement concret</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {visibleRepos.map((item) => (
                <tr key={item.repo} className="align-top">
                  <td className="py-3.5 px-4 font-mono font-semibold text-white whitespace-nowrap">
                    <a href={item.url} target="_blank" rel="noreferrer" className="hover:text-[#E8B931] hover:underline">
                      {item.repo}
                    </a>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-[#D4DCE6]">{item.availability}</td>
                  <td className="py-3.5 px-4 text-[#9AA6B8] max-w-xs">{item.licenseAndRights}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-[#E8B931]">{item.verdict}</td>
                  <td className="py-3.5 px-4 text-[#C3CDD9] max-w-sm">{item.takeaway}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Honest Missing Capabilities Disclosure */}
      <div className="rounded-xl p-6 bg-[#1A212E] border border-[#E8B931]/30 space-y-3">
        <p className="text-xs font-mono text-[#E8B931]">Transparence capacités & outils manquants</p>
        <h3 className="text-lg font-bold text-white">Ce que cet environnement fait maintenant vs ce qui nécessite un outil externe</h3>
        <div className="grid md:grid-cols-2 gap-4 text-xs text-[#D4DCE6] leading-relaxed">
          <div className="p-4 rounded-lg bg-[#0A0D12] border border-white/10">
            <p className="font-bold text-white mb-1">Produit nativement ici (0 € dépensé)</p>
            <p>
              Photographies clés haute fidélité (tunnel stade, cage 5v5, maillots club house, affiche pitch, scène salon étudiant), 3 directions artistiques complètes, 12 écrans interactifs branchés au moteur réel, et préservation intégrale des 16 écrans existants.
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#0A0D12] border border-white/10">
            <p className="font-bold text-white mb-1">Outils manquants ici (prompts prêts dans l’onglet Audiovisuel)</p>
            <p>
              Rendu vidéo MP4/MOV final (Veo 3 / Google Flow / Higgsfield) et mixage audio final (ElevenLabs / banque SFX libre). Tous les prompts exacts, ratios et timecodes sont fournis prêts à copier dans l’onglet Audiovisuel — zéro rendu lourd sur MacBook Air M1, zéro dépense cloud automatique.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AudiovisualCampaignView() {
  const [selectedId, setSelectedId] = useState<string>(AUDIOVISUAL_CAMPAIGN[0].id);
  const { showToast } = useTournament();
  const current = AUDIOVISUAL_CAMPAIGN.find((a) => a.id === selectedId) ?? AUDIOVISUAL_CAMPAIGN[0];

  const handleCopyPrompt = () => {
    navigator.clipboard?.writeText(current.externalToolPrompt).catch(() => {});
    showToast(`Prompt vidéo copié pour ${current.title}`);
  };

  return (
    <section aria-label="Campagne audiovisuelle complète" className="space-y-8">
      <div className="border-b border-white/12 pb-6 max-w-3xl">
        <p className="text-xs font-mono text-[#E8B931]">Section 10 · Production audiovisuelle (9 formats)</p>
        <h2 className="text-3xl md:text-4xl font-extrabold font-athletic uppercase tracking-tight mt-1">
          Campagne vidéo complète · Du Teaser 15 s à la Célébration
        </h2>
        <p className="text-sm text-[#9AA6B8] mt-2 leading-relaxed">
          Chaque format est découpé plan par plan (rythme, transitions, sound design et prompt Veo / Google Flow prêt à l’emploi), conçu pour un workflow cloud léger sans surcharger un MacBook Air M1 ni déclencher de dépense sans validation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Format List */}
        <div className="lg:col-span-4 space-y-2">
          {AUDIOVISUAL_CAMPAIGN.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931]'
                    : 'bg-[#121720] text-white border-white/10 hover:bg-white/8'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{item.title}</span>
                  <span className="text-xs font-mono opacity-80 tabular-nums">{item.duration}</span>
                </div>
                <p className={`text-xs mt-0.5 ${active ? 'text-[#0A0D12]/80' : 'text-[#9AA6B8]'}`}>
                  {item.ratio} · {item.channel.split(' · ')[0]}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Deliverable Breakdown */}
        <div className="lg:col-span-8 rounded-2xl p-6 md:p-8 bg-[#121720] border border-white/12 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs font-mono text-[#E8B931]">
                {current.duration} · {current.ratio} · {current.channel}
              </p>
              <h3 className="text-3xl font-extrabold font-athletic uppercase mt-1 text-white">
                {current.title}
              </h3>
              <p className="text-sm text-[#C3CDD9] mt-2">{current.objective}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#0A0D12] border border-white/10 space-y-1">
              <p className="font-mono text-[#E8B931]">Rythme & Montage</p>
              <p className="text-[#D4DCE6] leading-relaxed">{current.pacing}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0A0D12] border border-white/10 space-y-1">
              <p className="font-mono text-[#E8B931]">Design Sonore</p>
              <p className="text-[#D4DCE6] leading-relaxed">{current.soundDesign}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0A0D12] border border-white/10 space-y-1">
              <p className="font-mono text-[#E8B931]">Transitions</p>
              <p className="text-[#D4DCE6] leading-relaxed">{current.transitions}</p>
            </div>
          </div>

          {/* Shotlist */}
          <div className="space-y-2.5">
            <p className="text-xs font-mono text-[#9AA6B8]">DÉCOUPAGE PLAN PAR PLAN</p>
            {current.shots.map((shot) => (
              <div
                key={shot.time}
                className="p-4 rounded-xl bg-[#0A0D12] border border-white/8 grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs"
              >
                <span className="md:col-span-2 font-mono font-bold text-[#E8B931] tabular-nums">
                  {shot.time}
                </span>
                <p className="md:col-span-6 text-[#D4DCE6]">{shot.visual}</p>
                <p className="md:col-span-4 font-mono text-white font-semibold md:text-right">
                  « {shot.textOverlay} »
                </p>
              </div>
            ))}
          </div>

          {/* Ready-to-paste external Veo / Flow Prompt */}
          <div className="p-5 rounded-xl bg-[#1A212E] border border-white/15 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-mono text-[#E8B931]">Prompt & Pipeline prêt pour Google Flow / Veo / Cloud</p>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="px-3.5 py-2 text-xs font-bold rounded-lg bg-[#E8B931] text-[#0A0D12] whitespace-nowrap"
              >
                Copier le prompt
              </button>
            </div>
            <p className="text-xs font-mono text-[#E2E8F0] leading-relaxed">
              {current.externalToolPrompt}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ValidationProtocolView() {
  const { showToast } = useTournament();
  const summary = useMemo(() => summarizeValidationHypotheses(VALIDATION_CRITERIA), []);

  const handleCopyScript = () => {
    const script =
      'Protocole Test Étudiant Residence Cup (5 min / personne) : 1. Montrer l’accueil 5 secondes -> "C’est quoi l’événement, combien ça coûte, tu t’inscrirais ?" 2. Montrer l’ancienne interface La Passe puis les 3 directions (TUNNEL 90’, CAGE RUSH, CLUB HOUSE 98) dans un ordre alterné. 3. Noter de 1 à 5 les 9 critères et demander quelle affiche ils transféreraient sur le groupe de l’étage.';
    navigator.clipboard?.writeText(script).catch(() => {});
    showToast('Guide d’entretien étudiant copié');
  };

  return (
    <section aria-label="Protocole de validation utilisateur" className="space-y-8">
      <div className="border-b border-white/12 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#E8B931]">
            Section 11 · Validation utilisateur · Hypothèses non testées terrain
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold font-athletic uppercase tracking-tight mt-1">
            Protocole comparatif auprès de 6 à 10 étudiants résidents
          </h2>
          <p className="text-sm text-[#9AA6B8] mt-2 leading-relaxed">
            Important : aucun test terrain n’ayant encore été mené dans cette session, les estimations ci-dessous sont explicitement présentées comme des <strong className="text-white">hypothèses de travail à vérifier</strong>, jamais comme des faits mesurés.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopyScript}
          className="px-4 py-2.5 text-xs font-bold rounded-lg bg-[#E8B931] text-[#0A0D12] whitespace-nowrap shrink-0"
        >
          Copier le script d’entretien (5 min)
        </button>
      </div>

      {/* Explicit Hypothesis Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { name: "TUNNEL 90'", avg: summary.averageTunnel, note: 'Hypothèse · Fort ADN FIFA/FC' },
          { name: 'CAGE RUSH', avg: summary.averageCage, note: 'Hypothèse · Clarté & énergie' },
          { name: 'CLUB HOUSE 98', avg: summary.averageClubHouse, note: 'Hypothèse · Partage & accueil' },
          { name: 'Ancienne DA (La Passe)', avg: summary.averageLegacy, note: 'Référence rejetée · Trop institutionnelle' },
        ].map((card) => (
          <div key={card.name} className="p-5 rounded-xl bg-[#121720] border border-white/12">
            <p className="text-xs font-mono text-[#9AA6B8]">{card.name}</p>
            <p className="text-3xl font-extrabold font-mono tabular-nums mt-1 text-white">
              {card.avg.toFixed(1)} <span className="text-sm font-normal text-[#9AA6B8]">/ 5</span>
            </p>
            <p className="text-xs text-[#9AA6B8] mt-1">{card.note}</p>
          </div>
        ))}
      </div>

      {/* 9-Criteria Comparative Matrix */}
      <div className="rounded-xl overflow-hidden bg-[#121720] border border-white/12 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/12 text-[#9AA6B8] font-mono">
              <th className="py-3.5 px-4">Critère mesuré (protocole 5 min)</th>
              <th className="py-3.5 px-4 text-right">TUNNEL 90' (Hyp.)</th>
              <th className="py-3.5 px-4 text-right">CAGE RUSH (Hyp.)</th>
              <th className="py-3.5 px-4 text-right">CLUB HOUSE 98 (Hyp.)</th>
              <th className="py-3.5 px-4 text-right">Ancienne DA (Hyp.)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8 font-mono tabular-nums">
            {VALIDATION_CRITERIA.map((c) => (
              <tr key={c.id}>
                <td className="py-3.5 px-4 font-sans text-sm text-white">{c.label}</td>
                <td className="py-3.5 px-4 text-right text-[#E8B931] font-bold">{c.hypothesisTunnel.toFixed(1)}</td>
                <td className="py-3.5 px-4 text-right text-white">{c.hypothesisCage.toFixed(1)}</td>
                <td className="py-3.5 px-4 text-right text-white">{c.hypothesisClubHouse.toFixed(1)}</td>
                <td className="py-3.5 px-4 text-right text-[#9AA6B8]">{c.baselineLegacy.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Concrete Field Test Methodology */}
      <div className="grid md:grid-cols-3 gap-4 text-xs">
        {[
          {
            title: '01. Test 5 secondes (à l’aveugle)',
            body: 'Montrer l’accueil mobile pendant 5 secondes puis cacher l’écran. Mesurer si l’étudiant cite spontanément : tournoi FIFA, résidence, 0 € gratuit, envie de jouer.',
          },
          {
            title: '02. Comparaison croisée A/B/C vs Ancien',
            body: 'Alterner l’ordre d’affichage des 3 directions pour éviter le biais de récence, puis montrer l’ancienne DA La Passe en dernier pour mesurer l’écart émotionnel réel.',
          },
          {
            title: '03. Test d’action réelle',
            body: 'Demander à l’étudiant de choisir son club et sa carte joueur sans aide. Mesurer le temps d’inscription (< 45 s) et s’il accepterait d’envoyer l’invitation à un ami.',
          },
        ].map((step) => (
          <div key={step.title} className="p-5 rounded-xl bg-[#121720] border border-white/12 space-y-2">
            <h3 className="text-sm font-bold text-white">{step.title}</h3>
            <p className="text-[#9AA6B8] leading-relaxed">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
