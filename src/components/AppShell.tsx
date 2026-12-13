import React, { useState } from 'react';
import { useTournament } from '../context/TournamentContext';
import { useCloudSync } from '../context/CloudSyncContext';
import type { ScreenId } from '../types/tournament';

interface NavItem {
  id: ScreenId;
  label: string;
  icon: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Rôles & Accès',
    items: [
      { id: 'roles', label: 'Portail des Rôles', icon: 'groups' },
      { id: 'espace-joueur', label: 'Espace Joueur', icon: 'sports_esports' },
    ],
  },
  {
    title: 'Tournoi',
    items: [
      { id: 'arene', label: 'Arène & Accueil', icon: 'sports_soccer' },
      { id: 'equipes', label: 'Équipes FIFA', icon: 'shield' },
      { id: 'tirage', label: 'Tirage en direct', icon: 'shuffle' },
      { id: 'scores', label: 'Scores & Poules', icon: 'leaderboard' },
    ],
  },
  {
    title: 'Expérience Joueur',
    items: [
      { id: 'pass', label: 'Billets & Pass QR', icon: 'qr_code_2' },
      { id: 'carte-fc', label: 'Carte Joueur FC', icon: 'badge' },
      { id: 'paris', label: 'Paris & Défis', icon: 'toll' },
      { id: 'boutique', label: 'Boutique BDE', icon: 'storefront' },
      { id: 'coffre', label: 'Coffre Mystère', icon: 'lock' },
    ],
  },
  {
    title: 'Staff & Diffusion',
    items: [
      { id: 'organisateur', label: 'Espace Organisateur', icon: 'tune' },
      { id: 'arbitre', label: 'Mode Arbitre', icon: 'timer' },
      { id: 'vendeur', label: 'Espace Vendeur BDE', icon: 'point_of_sale' },
      { id: 'admin', label: 'Espace Administrateur', icon: 'admin_panel_settings' },
      { id: 'console', label: 'Console Multi-Rôles', icon: 'dashboard_customize' },
      { id: 'tv', label: 'Écran TV Salle B2', icon: 'tv' },
    ],
  },
  {
    title: 'Souvenirs & Clôture',
    items: [
      { id: 'battle', label: 'Battle Generator', icon: 'bolt' },
      { id: 'champion', label: 'Affiche Champion', icon: 'workspace_premium' },
      { id: 'sondage', label: 'Sondage & Idées', icon: 'rate_review' },
    ],
  },
];

export function ResilientImage({
  src,
  alt,
  className,
  fallbackTitle,
  fallbackIcon = 'emoji_events',
}: {
  src: string;
  alt: string;
  className: string;
  fallbackTitle: string;
  fallbackIcon?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#1A212E] to-[#0A0D12] flex items-center justify-center p-4`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center gap-2 text-[#E8B931] opacity-90">
          <span className="material-symbols-outlined text-2xl" aria-hidden="true">
            {fallbackIcon}
          </span>
          <span className="font-athletic uppercase text-lg font-bold tracking-wide">{fallbackTitle}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function AppShell({
  children,
  onOpenPrototype,
  onOpenDossier,
}: {
  children: React.ReactNode;
  onOpenPrototype?: () => void;
  onOpenDossier?: () => void;
}) {
  const { activeScreen, setActiveScreen, toastMessage, activePlayer, state } = useTournament();
  const { openDrawer: openCloudDrawer, user: cloudUser } = useCloudSync();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isTvMode = activeScreen === 'tv';

  const getHeaderRightAction = () => {
    if (activeScreen === 'organisateur') {
      return {
        label: 'Ouvrir l’écran TV',
        icon: 'tv',
        onClick: () => setActiveScreen('tv'),
      };
    }
    if (activeScreen === 'vendeur') {
      return {
        label: 'Voir la boutique joueurs',
        icon: 'storefront',
        onClick: () => setActiveScreen('boutique'),
      };
    }
    return {
      label: 'Afficher mon Pass QR',
      icon: 'qr_code_2',
      onClick: () => setActiveScreen('pass'),
    };
  };

  const rightAction = getHeaderRightAction();
  const currentTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeScreen)?.label ?? 'Residence Cup';

  if (isTvMode) {
    return (
      <div className="min-h-screen bg-[#0A0D12] text-[#F4F6F9] font-body">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveScreen('arene')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9AA6B8] hover:text-[#E8B931] bg-[#121720] border border-[#252E3D] rounded px-3 py-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_back
            </span>
            <span>Retour Arène</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen('organisateur')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9AA6B8] hover:text-[#E8B931] bg-[#121720] border border-[#252E3D] rounded px-3 py-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              tune
            </span>
            <span>Piloter (Orga)</span>
          </button>
        </div>

        {children}

        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#121720] text-[#F4F6F9] border border-[#E8B931]/50 px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 max-w-xs w-max"
          >
            <span className="material-symbols-outlined text-base text-[#E8B931]" aria-hidden="true">
              info
            </span>
            <span className="font-body text-[13px] font-medium">{toastMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#F4F6F9] font-body flex">
      {/* Desktop Sidebar Rail — TUNNEL 90' Obsidian Command */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-[#0D1118] border-r border-[#252E3D] sticky top-0 h-screen overflow-y-auto">
        <div className="px-5 py-5 border-b border-[#252E3D] flex items-center gap-3">
          <div className="w-9 h-9 clip-angle-60 bg-[#E8B931] text-[#0A0D12] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px] filled" aria-hidden="true">
              sports_soccer
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-athletic text-[22px] font-extrabold uppercase tracking-tight text-[#F4F6F9] leading-none truncate">
              RESIDENCE CUP
            </span>
            <span className="font-mono text-[10px] text-[#E8B931] tracking-wider mt-1 truncate">
              TUNNEL 90&apos; · 0 € STRICT
            </span>
          </div>
        </div>

        <div className="px-4 py-3.5 border-b border-[#252E3D] bg-[#121720]/70 flex items-center justify-between gap-2">
          <div className="flex flex-col min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9AA6B8]">
              Titulaire actif
            </span>
            <span className="font-label text-[13px] font-semibold text-[#F4F6F9] truncate">
              {activePlayer.pseudo} · Ch. {activePlayer.room}
            </span>
          </div>
          <span className="font-mono text-[12px] font-bold text-[#E8B931] tabular-nums whitespace-nowrap shrink-0">
            {state.pointsWallet} pts
          </span>
        </div>

        <nav aria-label="Écrans de l'application" className="flex-1 px-3 py-4 flex flex-col gap-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <span className="px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#9AA6B8]/80">
                {group.title}
              </span>
              {group.items.map((item) => {
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreen(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-left transition-colors duration-150 whitespace-nowrap ${
                      active
                        ? 'bg-[#E8B931] text-[#0A0D12] font-bold'
                        : 'text-[#C8D1DF] hover:bg-[#161C27] hover:text-white'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${active ? 'filled' : ''}`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-[13px] truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {(onOpenPrototype || onOpenDossier) && (
          <div className="p-3 border-t border-[#252E3D] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => openCloudDrawer('sheets')}
              className="w-full px-3 py-2 rounded-md text-left text-xs font-mono font-bold text-[#F4F2EC] bg-[#161C30] border border-[#34A853]/50 hover:border-[#34A853] transition-colors flex items-center justify-between"
            >
              <span>{cloudUser ? 'Cloud & Sheets (Connecté)' : 'Firebase & Google Sheets'}</span>
              <span className="material-symbols-outlined text-[16px] text-[#34A853]" aria-hidden="true">
                table_view
              </span>
            </button>
            {onOpenPrototype && (
              <button
                type="button"
                onClick={onOpenPrototype}
                className="w-full px-3 py-2 rounded-md text-left text-xs font-mono font-bold text-[#F4F2EC] bg-[#FF4D2A]/15 border border-[#FF4D2A]/45 hover:bg-[#FF4D2A] hover:text-[#F4F2EC] transition-colors flex items-center justify-between"
              >
                <span>Expérience Game Feel</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  sports_esports
                </span>
              </button>
            )}
            {onOpenDossier && (
              <button
                type="button"
                onClick={onOpenDossier}
                className="w-full px-3 py-2 rounded-md text-left text-xs font-mono text-[#9AA6B8] hover:text-[#E8B931] hover:bg-[#161C27] transition-colors flex items-center justify-between"
              >
                <span>Dossier DA &amp; Campagne</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  open_in_new
                </span>
              </button>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-10">
        {/* Mobile & Tablet Sticky Header (< 15% viewport height) */}
        <header className="lg:hidden sticky top-0 z-20 bg-[#0A0D12]/95 backdrop-blur-md border-b border-[#252E3D] px-4 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveScreen('arene')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 clip-angle-60 bg-[#E8B931] text-[#0A0D12] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[16px] filled" aria-hidden="true">
                sports_soccer
              </span>
            </div>
            <span className="font-athletic text-[20px] font-extrabold uppercase tracking-tight text-[#F4F6F9] leading-none whitespace-nowrap">
              RESIDENCE CUP
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label={rightAction.label}
              onClick={rightAction.onClick}
              className="inline-flex items-center justify-center w-10 h-10 bg-[#121720] text-[#F4F6F9] rounded-md border border-[#252E3D] transition-colors hover:border-[#E8B931]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {rightAction.icon}
              </span>
            </button>
            <button
              type="button"
              aria-label="Ouvrir tous les écrans"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center justify-center w-10 h-10 bg-[#121720] text-[#F4F6F9] rounded-md border border-[#252E3D] transition-colors hover:border-[#E8B931]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                apps
              </span>
            </button>
          </div>
        </header>

        {/* Desktop Top Context Bar (Strict 3-zone rhythm) */}
        <header className="hidden lg:flex sticky top-0 z-20 bg-[#0A0D12]/90 backdrop-blur-md border-b border-[#252E3D] px-8 h-16 items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-athletic text-[22px] font-extrabold uppercase tracking-tight text-[#F4F6F9] whitespace-nowrap">
              {currentTitle}
            </span>
            <span aria-hidden="true" className="text-[#526075]">
              ·
            </span>
            <span className="font-mono text-[12px] text-[#9AA6B8] whitespace-nowrap truncate">
              Salon Commun Salle B2 · Phase : {state.phase} · Entrée 0 €
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setActiveScreen('roles')}
              className="text-xs font-semibold text-[#9AA6B8] hover:text-[#E8B931] transition-colors whitespace-nowrap shrink-0"
            >
              Rôles
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('tv')}
              className="text-xs font-semibold text-[#9AA6B8] hover:text-[#F4F6F9] transition-colors whitespace-nowrap shrink-0"
            >
              Grand Écran TV
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('pass')}
              className="px-4 py-2 text-xs font-bold bg-[#E8B931] text-[#0A0D12] clip-angle-60 hover:bg-[#F5CA4C] transition-colors whitespace-nowrap shrink-0"
            >
              Mon Pass QR
            </button>
          </div>
        </header>

        {/* Responsive Page Container (Full desktop presence, no desert-island collapse) */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 md:pt-7 flex flex-col gap-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigation principale"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0D1118]/95 backdrop-blur-md border-t border-[#252E3D] px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {[
          { id: 'arene' as ScreenId, label: 'Arène', icon: 'sports_soccer' },
          { id: 'tirage' as ScreenId, label: 'Tirage', icon: 'shuffle' },
          { id: 'pass' as ScreenId, label: 'Pass QR', icon: 'qr_code_2' },
          { id: 'scores' as ScreenId, label: 'Scores', icon: 'leaderboard' },
        ].map((tab) => {
          const active = activeScreen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveScreen(tab.id)}
              className={`flex flex-col items-center justify-center py-1 rounded transition-colors ${
                active ? 'text-[#E8B931]' : 'text-[#9AA6B8] hover:text-[#F4F6F9]'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[19px] ${active ? 'filled' : ''}`}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="font-label text-[11px] font-semibold whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex flex-col items-center justify-center py-1 rounded transition-colors ${
            !['arene', 'tirage', 'pass', 'scores'].includes(activeScreen)
              ? 'text-[#E8B931]'
              : 'text-[#9AA6B8] hover:text-[#F4F6F9]'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
            grid_view
          </span>
          <span className="font-label text-[11px] font-semibold whitespace-nowrap">Écrans</span>
        </button>
      </nav>

      {/* Mobile Full App Directory Sheet */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/75 flex items-end justify-center"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#121720] rounded-t-2xl border-t border-[#252E3D] max-h-[82vh] overflow-y-auto p-4 pb-8 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#252E3D] pb-3">
              <div className="flex flex-col">
                <span className="font-athletic uppercase text-[22px] font-extrabold text-[#F4F6F9]">
                  Tous les écrans (20)
                </span>
                <span className="font-mono text-[11px] text-[#9AA6B8]">
                  TUNNEL 90&apos; · Rôles, staff, TV &amp; sondage
                </span>
              </div>
              <button
                type="button"
                aria-label="Fermer le menu"
                onClick={() => setDrawerOpen(false)}
                className="w-10 h-10 rounded-md border border-[#252E3D] flex items-center justify-center text-[#F4F6F9]"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#9AA6B8] px-1">
                  {group.title}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {group.items.map((item) => {
                    const active = activeScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveScreen(item.id);
                          setDrawerOpen(false);
                        }}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-md border text-left transition-colors ${
                          active
                            ? 'bg-[#E8B931] text-[#0A0D12] border-[#E8B931] font-bold'
                            : 'bg-[#161C27] text-[#F4F6F9] border-[#252E3D]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span className="font-label text-[12px] font-semibold truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                openCloudDrawer('sheets');
              }}
              className="w-full py-2.5 rounded-md border border-[#34A853]/60 text-xs font-mono font-bold text-[#F4F2EC] bg-[#161C30]"
            >
              Firebase Cloud &amp; Google Sheets
            </button>
            {onOpenPrototype && (
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenPrototype();
                }}
                className="w-full py-2.5 rounded-md border border-[#FF4D2A]/60 text-xs font-mono font-bold text-[#F4F2EC] bg-[#FF4D2A]/20"
              >
                Retour Expérience Game Feel (Ivry 94)
              </button>
            )}
            {onOpenDossier && (
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onOpenDossier();
                }}
                className="w-full py-2.5 rounded-md border border-[#252E3D] text-xs font-mono text-[#E8B931] bg-[#0A0D12]"
              >
                Ouvrir le Dossier DA &amp; Campagne Vidéo
              </button>
            )}
          </div>
        </div>
      )}

      {/* Lightweight Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#121720] text-[#F4F6F9] border border-[#E8B931]/50 px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 max-w-xs w-max"
        >
          <span className="material-symbols-outlined text-[16px] text-[#E8B931]" aria-hidden="true">
            info
          </span>
          <span className="font-body text-[13px] font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
