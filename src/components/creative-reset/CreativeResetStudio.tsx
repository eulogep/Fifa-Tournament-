import React, { useState } from 'react';
import {
  ART_DIRECTIONS,
  type ArtDirectionId,
  type ArtifactId,
} from '../../data/creativeResetData';
import { ArtifactShowcase } from './ArtifactShowcase';
import {
  AudiovisualCampaignView,
  ReferencesLibraryView,
  ToolboxAuditView,
  ValidationProtocolView,
} from './ResearchAndToolingViews';
import { useTournament } from '../../context/TournamentContext';

type StudioSection = 'concepts' | 'references' | 'toolbox' | 'audiovisual' | 'validation';

const CHOSEN_DIRECTION_KEY = 'residence_cup_chosen_art_direction_v1';

interface CreativeResetStudioProps {
  onOpenEngine: () => void;
}

export function CreativeResetStudio({ onOpenEngine }: CreativeResetStudioProps) {
  const { toastMessage, showToast } = useTournament();
  const [section, setSection] = useState<StudioSection>('concepts');
  const [directionId, setDirectionId] = useState<ArtDirectionId>('tunnel-90');
  const [activeArtifact, setActiveArtifact] = useState<ArtifactId>('accueil-desktop');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chosenDirection, setChosenDirection] = useState<ArtDirectionId | null>(() => {
    try {
      const saved = localStorage.getItem(CHOSEN_DIRECTION_KEY) as ArtDirectionId | null;
      return saved === 'tunnel-90' || saved === 'cage-rush' || saved === 'club-house-98' ? saved : null;
    } catch {
      return null;
    }
  });

  const activeDirection =
    ART_DIRECTIONS.find((d) => d.id === directionId) ?? ART_DIRECTIONS[0];

  const handleChooseDirection = (id: ArtDirectionId) => {
    setChosenDirection(id);
    try {
      localStorage.setItem(CHOSEN_DIRECTION_KEY, id);
    } catch {
      // ignore storage errors
    }
    const label = ART_DIRECTIONS.find((d) => d.id === id)?.codeName ?? id;
    showToast(`Direction retenue : ${label} — prête pour déploiement sur le moteur`);
  };

  const navItems: { id: StudioSection; label: string }[] = [
    { id: 'concepts', label: 'Concepts' },
    { id: 'references', label: 'Références' },
    { id: 'toolbox', label: 'Outils' },
    { id: 'audiovisual', label: 'Audiovisuel' },
    { id: 'validation', label: 'Validation' },
  ];

  const isConceptsLight = section === 'concepts' && activeDirection.palette.isLight;
  const pageBg =
    section === 'concepts'
      ? activeDirection.palette.canvas
      : '#0A0D12';
  const pageText =
    section === 'concepts'
      ? activeDirection.palette.textPrimary
      : '#F4F6F9';

  return (
    <div
      className="min-h-screen transition-colors duration-200 flex flex-col"
      style={{ backgroundColor: pageBg, color: pageText }}
    >
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: isConceptsLight ? 'rgba(239, 236, 230, 0.92)' : 'rgba(10, 13, 18, 0.9)',
          borderColor: isConceptsLight ? 'rgba(20, 21, 24, 0.12)' : 'rgba(244, 246, 249, 0.12)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => setSection('concepts')}
            className="text-xl font-extrabold font-athletic uppercase tracking-tight whitespace-nowrap shrink-0 text-left"
          >
            Residence Cup
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Navigation du studio de refonte" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                    active
                      ? 'border-current opacity-100 font-semibold'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenEngine}
              className="px-4 py-2 text-xs font-bold rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: isConceptsLight ? '#141518' : '#E8B931',
                color: isConceptsLight ? '#FFFFFF' : '#0A0D12',
              }}
            >
              Moteur Tournoi
            </button>
            <button
              type="button"
              aria-label="Ouvrir le menu de navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg border border-current/20"
            >
              <span className="material-symbols-outlined text-lg">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigation mobile du studio"
            className="md:hidden px-4 pb-4 pt-2 border-t flex flex-wrap gap-2"
            style={{ borderColor: isConceptsLight ? 'rgba(20,21,24,0.12)' : 'rgba(255,255,255,0.12)' }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${
                  section === item.id
                    ? isConceptsLight
                      ? 'bg-[#141518] text-white'
                      : 'bg-[#E8B931] text-[#0A0D12]'
                    : 'bg-current/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-7 space-y-7">
        {section === 'concepts' && (
          <>
            {/* Editorial Header & 3-Direction Chooser */}
            <section aria-label="Sélection des 3 directions artistiques" className="space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-3xl space-y-2">
                  <p className="text-xs font-mono opacity-75">
                    Refonte Artistique Football Gaming · Design Before Code · Moteur existant préservé
                  </p>
                  <h1 className="text-4xl md:text-5xl font-extrabold font-athletic uppercase tracking-tight leading-[0.95] text-balance">
                    Trois directions football gaming distinctes à arbitrer
                  </h1>
                  <p className="text-sm md:text-base opacity-80 leading-relaxed max-w-2xl">
                    Comparaison haute fidélité avant toute réécriture du produit final. Chaque proposition décline les 12 écrans et supports demandés à partir de données réelles du tournoi, sans copier aucun asset protégé et sans tomber dans le cliché noir-et-vert.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleChooseDirection(activeDirection.id)}
                    className="px-5 py-3 text-xs font-bold rounded-lg transition-transform active:scale-95 whitespace-nowrap"
                    style={{
                      backgroundColor: activeDirection.palette.accent,
                      color: activeDirection.id === 'tunnel-90' ? '#0A0D12' : '#FFFFFF',
                    }}
                  >
                    {chosenDirection === activeDirection.id
                      ? `Direction retenue : ${activeDirection.codeName}`
                      : `Retenir ${activeDirection.codeName}`}
                  </button>
                </div>
              </div>

              {/* 3 Distinct Art Direction Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="radiogroup" aria-label="Choix de direction artistique">
                {ART_DIRECTIONS.map((dir, index) => {
                  const selected = dir.id === directionId;
                  const isChosen = dir.id === chosenDirection;
                  return (
                    <button
                      key={dir.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDirectionId(dir.id)}
                      className="text-left rounded-xl p-5 border transition-all flex flex-col justify-between gap-4"
                      style={{
                        backgroundColor: dir.palette.surface,
                        color: dir.palette.textPrimary,
                        borderColor: selected ? dir.palette.accent : dir.palette.border,
                        boxShadow: selected ? `0 0 0 2px ${dir.palette.accent}` : 'none',
                      }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono opacity-75">
                          <span>0{index + 1}. Direction</span>
                          <span>{isChosen ? 'Retenue' : selected ? 'Active' : 'Comparer'}</span>
                        </div>
                        <h2 className={`text-3xl font-extrabold leading-none ${dir.typography.displayClass}`}>
                          {dir.codeName}
                        </h2>
                        <p className="text-xs font-semibold opacity-85">{dir.subtitle}</p>
                        <p className="text-xs opacity-75 leading-relaxed">{dir.emotionalHook}</p>
                      </div>

                      {/* Palette Swatches */}
                      <div className="flex items-center gap-2 pt-3 border-t border-current/15">
                        {dir.swatches.map((sw) => (
                          <div key={sw.hex} className="flex items-center gap-1.5">
                            <span
                              className="w-4 h-4 rounded-sm border border-current/25 inline-block"
                              style={{ backgroundColor: sw.hex }}
                              title={`${sw.name} (${sw.hex})`}
                            />
                          </div>
                        ))}
                        <span className="text-[11px] font-mono opacity-70 ml-auto">
                          {dir.palette.isLight ? 'Clair · Béton' : dir.id === 'club-house-98' ? 'Pelouse · Crème' : 'Nuit · Or'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Interactive 12-Artifact High-Fidelity Showcase */}
            <ArtifactShowcase
              direction={activeDirection}
              activeArtifact={activeArtifact}
              onSelectArtifact={setActiveArtifact}
              onOpenEngine={onOpenEngine}
            />
          </>
        )}

        {section === 'references' && <ReferencesLibraryView />}
        {section === 'toolbox' && <ToolboxAuditView />}
        {section === 'audiovisual' && <AudiovisualCampaignView />}
        {section === 'validation' && <ValidationProtocolView />}
      </main>

      {/* Quiet Footer */}
      <footer
        className="border-t py-6 px-4 sm:px-6 lg:px-8 text-xs opacity-70"
        style={{
          borderColor: isConceptsLight ? 'rgba(20, 21, 24, 0.12)' : 'rgba(244, 246, 249, 0.1)',
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>Residence Cup · Studio de Direction Artistique Football Gaming · Tournoi gratuit 0 €</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={onOpenEngine} className="hover:underline">
              Ouvrir les 16 écrans du moteur existant
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg text-xs font-semibold shadow-xl border"
          style={{
            backgroundColor: '#141518',
            color: '#F4F6F9',
            borderColor: 'rgba(232, 185, 49, 0.5)',
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
