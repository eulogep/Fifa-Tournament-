import React from 'react';
import { useTournament } from '../context/TournamentContext';
import type { RoleId, ScreenId } from '../types/tournament';
import { auditTournamentIntegrity } from '../utils/tournamentOpsLogic';

interface RoleCardDef {
  roleId: RoleId;
  screenId: ScreenId;
  title: string;
  tag: string;
  icon: string;
  description: string;
  metric: string;
  cta: string;
  accent?: boolean;
}

export function RolesHubScreen() {
  const { state, activePlayer, getPlayerClub, setActiveRole, setActiveScreen } = useTournament();

  const presentCount = state.players.filter((p) => p.present).length;
  const validatedMatches = state.matches.filter((m) => m.validated).length;
  const pendingOrders = state.redemptions.filter((r) => !r.delivered).length;
  const activeProducts = state.products.filter((p) => p.active).length;
  const audit = auditTournamentIntegrity(state);
  const playerClub = getPlayerClub(activePlayer.id);

  const roles: RoleCardDef[] = [
    {
      roleId: 'joueur',
      screenId: 'espace-joueur',
      title: 'Joueur / Résident',
      tag: 'COMPÉTITEUR',
      icon: 'sports_esports',
      description: 'Ton hub personnel : prochain match, Pass QR, carte joueur évolutive, paris amicaux et boutique points.',
      metric: `${activePlayer.pseudo} · ${playerClub?.shortName ?? 'Club libre'} · ${state.pointsWallet} pts`,
      cta: 'Ouvrir Espace Joueur',
    },
    {
      roleId: 'organisateur',
      screenId: 'organisateur',
      title: 'Organisateur Tournoi',
      tag: 'PILOTAGE LIVE',
      icon: 'tune',
      description: 'Gérer et annoter tous les scores, nommer les gagnants, piloter la TV, checklist soirée et récap WhatsApp.',
      metric: `${validatedMatches}/${state.matches.length} scores validés · Phase ${state.phase}`,
      cta: 'Ouvrir Espace Organisateur',
      accent: true,
    },
    {
      roleId: 'arbitre',
      screenId: 'arbitre',
      title: 'Arbitre & Pointage',
      tag: 'TERRAIN & CHRONO',
      icon: 'timer',
      description: 'Chronomètre officiel 6 min, score en direct domicile/extérieur, tags d’événements et pointage des 8 arrivées.',
      metric: `${presentCount}/8 résidents pointés présents`,
      cta: 'Ouvrir Mode Arbitre',
    },
    {
      roleId: 'vendeur',
      screenId: 'vendeur',
      title: 'Vendeur BDE',
      tag: 'STAND SALLE B2',
      icon: 'point_of_sale',
      description: 'Mettre des snacks en vente, ajuster prix/stocks en temps réel et servir les bons & retraits joueurs.',
      metric: `${activeProducts} articles · ${pendingOrders} retrait(s) à servir`,
      cta: 'Ouvrir Espace Vendeur',
    },
    {
      roleId: 'admin',
      screenId: 'admin',
      title: 'Administrateur',
      tag: 'SÉCURITÉ & AUDIT',
      icon: 'admin_panel_settings',
      description: 'Audit d’intégrité du tirage, gestion de la liste des 8 résidents, mode 0 € strict, export JSON et reset.',
      metric: audit.passed ? 'Audit OK · 5/5 contrôles valides' : 'Audit : vérification requise',
      cta: 'Ouvrir Espace Admin',
    },
    {
      roleId: 'spectateur',
      screenId: 'tv',
      title: 'Spectateur & Écran TV',
      tag: 'SALLE COMMUNE B2',
      icon: 'tv',
      description: 'Affichage grand écran 16:9 des scores en direct, classements Poules A/B, tableau final et coffre scellé.',
      metric: state.tvAnnouncement ? 'Annonce TV active' : 'Diffusion live prête',
      cta: 'Ouvrir Grand Écran TV',
    },
  ];

  const handleEnterRole = (role: RoleCardDef) => {
    setActiveRole(role.roleId);
    setActiveScreen(role.screenId);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section aria-label="Portail des rôles Residence Cup" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest bg-[#E8B931] text-[#0A0D12] px-2.5 py-0.5 clip-angle-60">
            ESPACES DÉDIÉS PAR RÔLE
          </span>
          <span className="font-mono text-xs text-[#9AA6B8] tabular-nums">
            6 rôles · Entrée 0 €
          </span>
        </div>
        <h1 className="font-athletic uppercase text-3xl md:text-4xl font-extrabold text-[#F4F6F9] leading-none">
          Choisis ton espace de mission
        </h1>
        <p className="font-body text-sm text-[#9AA6B8] max-w-2xl">
          Chaque acteur de la soirée dispose de son propre écran optimisé — du joueur sur smartphone jusqu’au pilotage complet de l’organisateur et du stand BDE.
        </p>
      </section>

      {/* Role Cards Grid */}
      <section aria-label="Liste des rôles" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((role) => {
          const isCurrent = state.activeRole === role.roleId;
          return (
            <article
              key={role.roleId}
              className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                role.accent
                  ? 'bg-[#121720] border-[#E8B931]/60'
                  : isCurrent
                    ? 'bg-[#121720] border-[#1E9E5A]/60'
                    : 'bg-[#121720] border-[#252E3D] hover:border-[#3A475E]'
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-10 h-10 clip-angle-60 flex items-center justify-center shrink-0 ${
                      role.accent
                        ? 'bg-[#E8B931] text-[#0A0D12]'
                        : 'bg-[#1A212E] text-[#E8B931]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {role.icon}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#9AA6B8] bg-[#0A0D12] border border-[#252E3D] px-2 py-0.5 rounded">
                    {role.tag}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9] leading-tight">
                    {role.title}
                  </h2>
                  <p className="font-body text-xs text-[#9AA6B8] leading-relaxed">
                    {role.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-3 border-t border-[#252E3D]">
                <span className="font-mono text-[11px] font-semibold text-[#E8B931] tabular-nums">
                  {role.metric}
                </span>
                <button
                  type="button"
                  onClick={() => handleEnterRole(role)}
                  className={`w-full py-2.5 px-3 text-xs font-bold transition-colors flex items-center justify-between gap-2 ${
                    role.accent
                      ? 'bg-[#E8B931] text-[#0A0D12] clip-angle-60 hover:bg-[#F5CA4C]'
                      : 'bg-[#1A212E] text-[#F4F6F9] border border-[#252E3D] rounded hover:border-[#E8B931]'
                  }`}
                >
                  <span>{role.cta}</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* End-of-Tournament Survey Banner */}
      <section
        aria-label="Sondage de fin de tournoi"
        className="rounded-xl border border-[#1E9E5A]/40 bg-gradient-to-r from-[#121720] to-[#13221C] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1E9E5A]">
            CLÔTURE &amp; AMÉLIORATION CONTINUE · {state.surveyResponses.length} AVIS
          </span>
          <h2 className="font-athletic uppercase text-2xl font-extrabold text-[#F4F6F9]">
            Sondage &amp; Pistes d’amélioration Édition #2
          </h2>
          <p className="font-body text-xs text-[#9AA6B8] max-w-xl">
            Vote sur le prochain format, note l’organisation et propose tes idées concrètes pour rendre la prochaine Residence Cup encore meilleure.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveScreen('sondage')}
          className="px-4 py-2.5 bg-[#E8B931] text-[#0A0D12] font-label text-xs font-bold clip-angle-60 hover:bg-[#F5CA4C] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            rate_review
          </span>
          <span>Ouvrir le Sondage</span>
        </button>
      </section>
    </div>
  );
}
