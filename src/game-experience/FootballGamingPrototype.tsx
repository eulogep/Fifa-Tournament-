import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useTournament } from '../context/TournamentContext';
import { useCloudSync } from '../context/CloudSyncContext';
import { FootballJerseyCrest } from '../components/FootballJerseyCrest';
import { IVRY_GAME_ASSETS } from '../data/footballGamingDna';
import { computeObservedPlayerStats } from '../utils/creativeResetLogic';
import { gameAudio } from '../utils/gameAudioEngine';
import {
  MOTION_CURVES,
  MOTION_TIMINGS,
  PROTOTYPE_STAGE_ORDER,
  STAGE_META,
  buildIvryPassCode,
  getPrevStage,
  matchOpponentForClub,
  validateRegistrationInput,
  type PrototypeStage,
} from '../utils/gameMotionSystem';
import { IvryOfficialPass, KickoffButton } from './GameUiPrimitives';
import { CreativeDnaDrawer } from './CreativeDnaDrawer';

type PortraitMode = 'jersey' | 'initials' | 'emblem';

const BUILDINGS = ['Bâtiment A', 'Bâtiment B', 'Bâtiment C'] as const;
const POSITIONS = [
  { id: 'ATT', label: 'ATT · Finisseur' },
  { id: 'MIL', label: 'MIL · Meneur' },
  { id: 'DEF', label: 'DEF · Muraille' },
] as const;
const PLAYSTYLES = [
  'Roi du contre',
  'Tiki-taka',
  'Pressing haut',
  'Muraille',
] as const;

export function FootballGamingPrototype({
  onOpenEngine,
  onOpenLegacyDossier,
}: {
  onOpenEngine: () => void;
  onOpenLegacyDossier?: () => void;
}) {
  const { state, activePlayer, getPlayerClub, updateActivePlayerProfile } = useTournament();
  const { openDrawer: openCloudDrawer, user: cloudUser } = useCloudSync();

  const [stage, setStage] = useState<PrototypeStage>('entry');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => gameAudio.isEnabled());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [dnaDrawerOpen, setDnaDrawerOpen] = useState(false);

  // Registration & Identity state synced to TournamentContext
  const [pseudo, setPseudo] = useState(activePlayer.pseudo);
  const [room, setRoom] = useState(activePlayer.room);
  const [building, setBuilding] = useState<string>(activePlayer.building || 'Bâtiment B');
  const [position, setPosition] = useState<'ATT' | 'MIL' | 'DEF'>(activePlayer.pos);
  const [styleBadge, setStyleBadge] = useState<string>(activePlayer.styleBadge || 'Roi du contre');
  const [formErrors, setFormErrors] = useState<{ pseudo?: string; room?: string }>({});
  const [shakeCount, setShakeCount] = useState(0);

  // Identity Reveal state
  const [portraitMode, setPortraitMode] = useState<PortraitMode>('jersey');
  const [revealPhase, setRevealPhase] = useState<'flare' | 'revealed'>('revealed');
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
  const revealTimerRef = useRef<number | null>(null);

  // Team Selection state
  const initialClub = getPlayerClub(activePlayer.id) ?? state.clubs[0];
  const [selectedClubId, setSelectedClubId] = useState<string>(initialClub.id);

  const selectedClub = useMemo(
    () => state.clubs.find((c) => c.id === selectedClubId) ?? state.clubs[0],
    [state.clubs, selectedClubId],
  );

  const observedStats = useMemo(
    () => computeObservedPlayerStats(activePlayer.id, state.matches),
    [activePlayer.id, state.matches],
  );

  const passCode = useMemo(
    () => buildIvryPassCode(room, activePlayer.poule),
    [room, activePlayer.poule],
  );

  const matchedOpponent = useMemo(
    () => matchOpponentForClub(activePlayer.id, selectedClub.id, state.players, state.clubs),
    [activePlayer.id, selectedClub.id, state.players, state.clubs],
  );

  const initials = useMemo(() => {
    const clean = (pseudo.trim() || 'IV').replace(/[^A-Za-zÀ-ÿ0-9]/g, '');
    return clean.slice(0, 2).toUpperCase() || 'IV';
  }, [pseudo]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      gameAudio.setEnabled(next);
      if (next) gameAudio.playHoverTick();
      return next;
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => !prev);
    gameAudio.playHoverTick();
  }, []);

  const triggerIdentityReveal = useCallback(() => {
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    gameAudio.playPackReveal();
    if (reducedMotion) {
      setRevealPhase('revealed');
      return;
    }
    setRevealPhase('flare');
    revealTimerRef.current = window.setTimeout(() => {
      setRevealPhase('revealed');
    }, 360);
  }, [reducedMotion]);

  const goToStage = useCallback(
    (next: PrototypeStage) => {
      if (next === 'identity') {
        setStage('identity');
        triggerIdentityReveal();
        return;
      }
      if (next === 'cinematic-cut') {
        gameAudio.playWhistleCut();
        setStage('cinematic-cut');
        return;
      }
      setStage(next);
    },
    [triggerIdentityReveal],
  );

  const handleRegistrationSubmit = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      const validation = validateRegistrationInput({ pseudo, room });
      if (!validation.valid) {
        setFormErrors(validation.errors);
        setShakeCount((c) => c + 1);
        gameAudio.playErrorBuzz();
        return;
      }
      setFormErrors({});
      updateActivePlayerProfile({ pseudo: pseudo.trim(), room: room.trim() });
      goToStage('identity');
    },
    [pseudo, room, updateActivePlayerProfile, goToStage],
  );

  const handleLockClub = useCallback(() => {
    updateActivePlayerProfile({ clubId: selectedClub.id });
    goToStage('cinematic-cut');
  }, [selectedClub.id, updateActivePlayerProfile, goToStage]);

  // Automatic transition from Stage 5 (Cinematic Cut) to Stage 6 (Opponent Reveal)
  useEffect(() => {
    if (stage !== 'cinematic-cut') return;
    const ms = reducedMotion ? MOTION_TIMINGS.reducedCinematicMs : MOTION_TIMINGS.cinematicMs;
    const timer = window.setTimeout(() => {
      setStage('opponent-reveal');
    }, ms);
    return () => window.clearTimeout(timer);
  }, [stage, reducedMotion]);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    };
  }, []);

  // Console-style keyboard navigation across stages
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (event.key === 'Escape') {
        if (dnaDrawerOpen) {
          setDnaDrawerOpen(false);
          gameAudio.playBackSweep();
          return;
        }
        if (stage !== 'entry') {
          gameAudio.playBackSweep();
          setStage(getPrevStage(stage));
        }
        return;
      }

      if (isTyping || dnaDrawerOpen) return;

      if (event.key.toLowerCase() === 'm') {
        toggleSound();
        return;
      }
      if (event.key.toLowerCase() === 'r') {
        toggleReducedMotion();
        return;
      }

      if (stage === 'team-select') {
        const idx = state.clubs.findIndex((c) => c.id === selectedClubId);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          const next = state.clubs[(idx + 1) % state.clubs.length];
          setSelectedClubId(next.id);
          gameAudio.playHoverTick();
          return;
        }
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          const prev = state.clubs[(idx - 1 + state.clubs.length) % state.clubs.length];
          setSelectedClubId(prev.id);
          gameAudio.playHoverTick();
          return;
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          handleLockClub();
          return;
        }
      }

      if (event.key === 'Enter') {
        if (stage === 'entry') {
          gameAudio.playConfirmThud();
          setStage('register');
        } else if (stage === 'identity') {
          gameAudio.playConfirmThud();
          setStage('team-select');
        } else if (stage === 'cinematic-cut') {
          setStage('opponent-reveal');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    dnaDrawerOpen,
    stage,
    state.clubs,
    selectedClubId,
    handleLockClub,
    toggleSound,
    toggleReducedMotion,
  ]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ rx: -y * 12, ry: x * 14 });
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className="min-h-screen bg-[#0E1220] text-[#F4F2EC] font-body flex flex-col overflow-x-hidden selection:bg-[#FF4D2A] selection:text-[#F4F2EC]">
        {/* TOP CONSOLE HEADER — Strict 3-zone rhythm */}
        <header className="sticky top-0 z-30 h-16 bg-[#0E1220]/90 backdrop-blur-md border-b border-[#F4F2EC]/12 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              gameAudio.playHoverTick();
              setStage('entry');
            }}
            className="flex items-center gap-2.5 shrink-0 text-left group cursor-pointer"
          >
            <span className="w-8 h-8 clip-kickoff-sm bg-[#FF4D2A] text-[#F4F2EC] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px] filled" aria-hidden="true">
                sports_soccer
              </span>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-athletic uppercase text-xl font-extrabold tracking-tight text-[#F4F2EC]">
                COUP D&apos;ENVOI
              </span>
              <span className="font-mono text-[10px] font-bold tracking-widest text-[#FF4D2A]">
                IVRY 94 · 0 €
              </span>
            </span>
          </button>

          {/* Zone 2: 6-Stage Single-Line Console Stepper */}
          <nav
            aria-label="Parcours interactif en 6 étapes"
            className="hidden md:flex items-center gap-1 overflow-x-auto no-scrollbar"
          >
            {PROTOTYPE_STAGE_ORDER.map((id) => {
              const meta = STAGE_META[id];
              const isActive = stage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    gameAudio.playHoverTick();
                    goToStage(id);
                  }}
                  className={`relative px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-[#F4F2EC]' : 'text-[#8C99B3] hover:text-[#F4F2EC]'
                  }`}
                >
                  <span className="text-[#FF4D2A] mr-1.5">{meta.index}</span>
                  <span>{meta.shortLabel}</span>
                  {isActive && (
                    <motion.span
                      layoutId="stage-nav-underline"
                      transition={{ duration: 0.22, ease: MOTION_CURVES.STRIKE }}
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#FF4D2A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Escape Hatch to Full 20-Screen Engine */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                gameAudio.playConfirmThud();
                onOpenEngine();
              }}
              className="clip-kickoff-sm bg-[#161C30] hover:bg-[#1F2844] border border-[#F4F2EC]/20 hover:border-[#FF4D2A] px-3.5 py-2 font-athletic uppercase text-xs sm:text-sm font-extrabold tracking-wide text-[#F4F2EC] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#FF4D2A]" aria-hidden="true">
                grid_view
              </span>
              <span>Hub Tournoi</span>
            </button>
          </div>
        </header>

        {/* Mobile Compact Stage Bar */}
        <div className="md:hidden bg-[#161C30]/95 border-b border-[#F4F2EC]/10 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PROTOTYPE_STAGE_ORDER.map((id) => {
            const meta = STAGE_META[id];
            const isActive = stage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  gameAudio.playHoverTick();
                  goToStage(id);
                }}
                className={`px-2.5 py-1 clip-kickoff-sm font-mono text-[10px] font-bold uppercase whitespace-nowrap shrink-0 ${
                  isActive ? 'bg-[#FF4D2A] text-[#F4F2EC]' : 'bg-[#0E1220] text-[#8C99B3]'
                }`}
              >
                {meta.index} {meta.shortLabel}
              </button>
            );
          })}
        </div>

        {/* MAIN FULL-VIEWPORT GAME STAGE */}
        <main className="flex-1 relative flex flex-col">
          <AnimatePresence mode="wait">
            {/* ==============================================================
                STAGE 1: ENTRÉE DANS L'EXPÉRIENCE
               ============================================================== */}
            {stage === 'entry' && (
              <motion.section
                key="entry"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: MOTION_TIMINGS.panel, ease: MOTION_CURVES.TRAJECTORY }}
                className="relative flex-1 flex items-center min-h-[calc(100vh-8rem)] overflow-hidden"
              >
                {/* Full-Bleed Floodlit Urban Stadium Art */}
                <img
                  src={IVRY_GAME_ASSETS.kickoffArena}
                  alt="Terrain nocturne illuminé sous projecteurs à Ivry-sur-Seine"
                  className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#0E1220] via-[#0E1220]/82 to-[#0E1220]/35"
                />
                <div aria-hidden="true" className="absolute inset-0 ivry-pitch-mesh opacity-35" />

                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left Broadcast Title & Entry CTA */}
                  <div className="lg:col-span-7 flex flex-col gap-5">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#FF4D2A]">
                      TOURNOI EA SPORTS FC · RÉSIDENCE IVRY-SUR-SEINE
                    </span>

                    <h1 className="font-athletic uppercase font-extrabold text-6xl sm:text-7xl xl:text-8xl leading-[0.88] tracking-tight text-[#F4F2EC]">
                      COUP D&apos;ENVOI
                      <span className="block text-[#FF4D2A]">IVRY 94</span>
                    </h1>

                    <p className="font-body text-base sm:text-lg text-[#D8E0F0] max-w-xl leading-relaxed">
                      Entre dans le vestiaire de la Salle Commune B2 : crée ton identité joueur,
                      verrouille ton club européen et découvre ton premier adversaire comme sur
                      console.
                    </p>

                    {/* Clean Unboxed Matchday Strip (Zero Pills) */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs sm:text-sm font-semibold text-[#F4F2EC]/90 border-t border-b border-[#F4F2EC]/15 py-3">
                      <span>Vendredi 20h30</span>
                      <span aria-hidden="true" className="text-[#FF4D2A]">·</span>
                      <span>Salle Commune B2</span>
                      <span aria-hidden="true" className="text-[#FF4D2A]">·</span>
                      <span className="text-[#FF4D2A] font-bold">Entrée 0 €</span>
                      <span aria-hidden="true" className="text-[#FF4D2A]">·</span>
                      <span>8 résidents</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <KickoffButton
                        variant="vermilion"
                        size="lg"
                        onClick={() => setStage('register')}
                      >
                        <span>Entrer dans le tunnel</span>
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </KickoffButton>

                      <KickoffButton
                        variant="ghost"
                        size="lg"
                        onClick={onOpenEngine}
                      >
                        <span>Accéder aux 20 écrans</span>
                      </KickoffButton>
                    </div>
                  </div>

                  {/* Right Authentic Lounge Night Card */}
                  <div className="lg:col-span-5">
                    <div className="clip-kickoff bg-[#161C30]/92 border border-[#F4F2EC]/15 overflow-hidden shadow-2xl">
                      <div className="relative aspect-video overflow-hidden">
                        <img
                          src={IVRY_GAME_ASSETS.loungeNight}
                          alt="Salle commune étudiante de nuit à Ivry avec grand écran et deux manettes"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#161C30] to-transparent" />
                        <span className="absolute bottom-3 left-4 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F4F2EC]">
                          SALLE COMMUNE B2 · DEUX PS5 PRÊTES
                        </span>
                      </div>

                      <div className="p-5 grid grid-cols-3 gap-4 border-t border-[#F4F2EC]/10">
                        <div className="flex flex-col">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C99B3]">
                            Inscription
                          </span>
                          <span className="font-athletic text-3xl font-extrabold text-[#FF4D2A] tabular-nums">
                            0 €
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C99B3]">
                            Format
                          </span>
                          <span className="font-athletic text-3xl font-extrabold text-[#F4F2EC] tabular-nums">
                            2 POULES
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C99B3]">
                            Coffre final
                          </span>
                          <span className="font-athletic text-3xl font-extrabold text-[#C8E6FF]">
                            SECRET
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                STAGE 2: INSCRIPTION JOUEUR (VESTIAIRE)
               ============================================================== */}
            {stage === 'register' && (
              <motion.section
                key="register"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: MOTION_TIMINGS.panel, ease: MOTION_CURVES.TRAJECTORY }}
                className="relative flex-1 flex items-center min-h-[calc(100vh-8rem)] overflow-hidden"
              >
                <img
                  src={IVRY_GAME_ASSETS.tunnelWalkout}
                  alt="Couloir de vestiaire éclairé en vermillon avec manette sur banc métallique"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-[#0E1220]/95 via-[#0E1220]/86 to-[#161C30]/78"
                />

                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Registration Form */}
                  <motion.form
                    key={shakeCount}
                    onSubmit={handleRegistrationSubmit}
                    animate={
                      shakeCount > 0 && !reducedMotion
                        ? { x: [-7, 7, -5, 5, -2, 0] }
                        : { x: 0 }
                    }
                    transition={{ duration: 0.3 }}
                    className="lg:col-span-7 clip-kickoff bg-[#161C30]/94 border border-[#F4F2EC]/15 p-6 sm:p-8 flex flex-col gap-6 shadow-2xl"
                    noValidate
                  >
                    <div className="flex flex-col gap-1 border-b border-[#F4F2EC]/12 pb-4">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                        ÉTAPE 02 · INSCRIPTION VESTIAIRE
                      </span>
                      <h1 className="font-athletic uppercase text-4xl sm:text-5xl font-extrabold leading-none text-[#F4F2EC]">
                        Enregistre ton profil résident
                      </h1>
                    </div>

                    {/* Pseudo & Room Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <label className="sm:col-span-8 flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C7D0E2]">
                          Pseudo manette (2 à 18 car.)
                        </span>
                        <input
                          type="text"
                          value={pseudo}
                          onChange={(e) => {
                            setPseudo(e.target.value);
                            if (formErrors.pseudo) setFormErrors((prev) => ({ ...prev, pseudo: undefined }));
                          }}
                          placeholder="ex. Alex_204"
                          className={`bg-[#0E1220] border px-4 py-3 font-body text-base font-semibold text-[#F4F2EC] placeholder:text-[#6B7894] focus:outline-none transition-colors ${
                            formErrors.pseudo
                              ? 'border-[#FF4D2A] ring-1 ring-[#FF4D2A]'
                              : 'border-[#F4F2EC]/20 focus:border-[#FF4D2A]'
                          }`}
                        />
                        {formErrors.pseudo && (
                          <span role="alert" className="font-mono text-[11px] text-[#FF4D2A]">
                            {formErrors.pseudo}
                          </span>
                        )}
                      </label>

                      <label className="sm:col-span-4 flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C7D0E2]">
                          N° Chambre
                        </span>
                        <input
                          type="text"
                          value={room}
                          onChange={(e) => {
                            setRoom(e.target.value);
                            if (formErrors.room) setFormErrors((prev) => ({ ...prev, room: undefined }));
                          }}
                          placeholder="204"
                          className={`bg-[#0E1220] border px-4 py-3 font-mono text-base font-bold text-[#F4F2EC] placeholder:text-[#6B7894] focus:outline-none transition-colors tabular-nums ${
                            formErrors.room
                              ? 'border-[#FF4D2A] ring-1 ring-[#FF4D2A]'
                              : 'border-[#F4F2EC]/20 focus:border-[#FF4D2A]'
                          }`}
                        />
                        {formErrors.room && (
                          <span role="alert" className="font-mono text-[11px] text-[#FF4D2A]">
                            {formErrors.room}
                          </span>
                        )}
                      </label>
                    </div>

                    {/* Building Selector with Sliding Focus */}
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C7D0E2]">
                        Bâtiment Ivry-sur-Seine
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {BUILDINGS.map((b) => {
                          const active = building === b;
                          return (
                            <button
                              key={b}
                              type="button"
                              onClick={() => {
                                gameAudio.playHoverTick();
                                setBuilding(b);
                              }}
                              className={`relative py-2.5 px-3 font-label text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                                active ? 'text-[#F4F2EC]' : 'bg-[#0E1220] text-[#8C99B3] hover:text-[#F4F2EC]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="bldg-focus"
                                  transition={{ duration: 0.18, ease: MOTION_CURVES.STRIKE }}
                                  className="absolute inset-0 bg-[#FF4D2A] clip-kickoff-sm"
                                />
                              )}
                              <span className="relative z-10">{b}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Position & Playstyle */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C7D0E2]">
                          Poste favori
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {POSITIONS.map((p) => {
                            const active = position === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  gameAudio.playHoverTick();
                                  setPosition(p.id);
                                }}
                                className={`relative py-2.5 font-athletic uppercase text-lg font-extrabold tracking-wide cursor-pointer ${
                                  active ? 'text-[#0E1220]' : 'bg-[#0E1220] text-[#C7D0E2] hover:text-white'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="pos-focus"
                                    transition={{ duration: 0.18, ease: MOTION_CURVES.STRIKE }}
                                    className="absolute inset-0 bg-[#F4F2EC] clip-kickoff-sm"
                                  />
                                )}
                                <span className="relative z-10">{p.id}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C7D0E2]">
                          Style déclaré
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {PLAYSTYLES.map((st) => {
                            const active = styleBadge === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => {
                                  gameAudio.playHoverTick();
                                  setStyleBadge(st);
                                }}
                                className={`py-2 px-2.5 text-xs font-semibold border transition-colors cursor-pointer truncate ${
                                  active
                                    ? 'bg-[#FF4D2A]/18 border-[#FF4D2A] text-[#F4F2EC]'
                                    : 'bg-[#0E1220] border-[#F4F2EC]/12 text-[#9AA7C0] hover:border-[#F4F2EC]/40'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Submit Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F4F2EC]/12">
                      <KickoffButton
                        variant="ghost"
                        onClick={() => {
                          gameAudio.playBackSweep();
                          setStage('entry');
                        }}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_back
                        </span>
                        <span>Retour</span>
                      </KickoffButton>

                      <KickoffButton type="submit" variant="vermilion" size="lg">
                        <span>Révéler mon identité joueur</span>
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          bolt
                        </span>
                      </KickoffButton>
                    </div>
                  </motion.form>

                  {/* Right Live Updating Ivry Official Pass */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C8E6FF]">
                      APERÇU EN DIRECT · TON BILLET OFFICIEL
                    </span>

                    <IvryOfficialPass
                      pseudo={pseudo.trim() || 'NOUVEAU JOUEUR'}
                      room={room.trim() || '---'}
                      building={building}
                      poule={activePlayer.poule}
                      passCode={passCode}
                      position={position}
                      styleBadge={styleBadge}
                      clubName={selectedClub.name}
                    />

                    <div className="bg-[#0E1220]/85 border border-[#F4F2EC]/12 p-4 flex flex-col gap-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#FF4D2A]">
                        Zéro stat inventée
                      </span>
                      <p className="font-body text-xs text-[#C7D0E2] leading-relaxed">
                        Ton billet et ta carte joueur s&apos;inscrivent directement dans le moteur du
                        tournoi. Tes statistiques de match évoluent uniquement après validation par
                        l&apos;arbitre en Salle B2.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                STAGE 3: CRÉATION & RÉVÉLATION DE L'IDENTITÉ NUMÉRIQUE
               ============================================================== */}
            {stage === 'identity' && (
              <motion.section
                key="identity"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative flex-1 flex items-center min-h-[calc(100vh-8rem)] overflow-hidden bg-[#0E1220]"
              >
                <div aria-hidden="true" className="absolute inset-0 ivry-pitch-mesh opacity-40" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[320px] rounded-full bg-[#FF4D2A]/16 blur-3xl"
                />

                {/* Choreographed Pack/Walkout Flare Beat */}
                <AnimatePresence>
                  {revealPhase === 'flare' && !reducedMotion && (
                    <motion.div
                      key="walkout-flare"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="absolute inset-0 z-20 bg-[#0E1220] flex items-center justify-center overflow-hidden"
                    >
                      <motion.div
                        initial={{ x: '-110%' }}
                        animate={{ x: '110%' }}
                        transition={{ duration: 0.35, ease: MOTION_CURVES.MATCH_CUT }}
                        className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FF4D2A] to-transparent skew-x-[-18deg]"
                      />
                      <span className="relative z-10 font-athletic uppercase text-5xl sm:text-7xl font-extrabold tracking-widest text-[#F4F2EC]">
                        CARTE IVRY 94
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left 3D Metallic Player Identity Card */}
                  <div className="lg:col-span-5 flex flex-col items-center">
                    <motion.div
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88, y: 26 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.42, ease: MOTION_CURVES.STRIKE }}
                      onPointerMove={handleCardPointerMove}
                      onPointerLeave={() => setCardTilt({ rx: 0, ry: 0 })}
                      style={
                        reducedMotion
                          ? undefined
                          : {
                              transform: `perspective(1000px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
                              transition: 'transform 120ms ease-out',
                            }
                      }
                      className="relative w-full max-w-[340px] aspect-[3/4] clip-kickoff overflow-hidden border border-[#F4F2EC]/25 shadow-[0_24px_70px_rgba(0,0,0,0.65)] select-none"
                    >
                      <img
                        src={IVRY_GAME_ASSETS.cardBackdrop}
                        alt="Fond métallique cobalt gravé Carte Identité Ivry-94"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-[#0E1220]/70 via-[#0E1220]/30 to-[#0E1220]/95"
                      />

                      <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                        {/* Top Card Telemetry */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col leading-none">
                            <span className="font-athletic uppercase text-4xl font-extrabold text-[#F4F2EC]">
                              {position}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-[#FF4D2A] mt-0.5">
                              POULE {activePlayer.poule}
                            </span>
                          </div>
                          <div className="text-right pr-2.5 flex flex-col leading-tight">
                            <span className="font-mono text-[10px] font-bold text-[#C8E6FF]">
                              {passCode}
                            </span>
                            <span className="font-mono text-[10px] text-[#C7D0E2]">
                              IVRY-SUR-SEINE
                            </span>
                          </div>
                        </div>

                        {/* Center Visual (Optional Portrait Modes) */}
                        <div className="flex flex-col items-center justify-center my-2">
                          {portraitMode === 'jersey' && (
                            <FootballJerseyCrest clubId={selectedClub.id} size={118} />
                          )}
                          {portraitMode === 'initials' && (
                            <div className="w-28 h-28 clip-kickoff bg-[#0E1220]/85 border-2 border-[#FF4D2A] flex items-center justify-center">
                              <span className="font-athletic uppercase text-6xl font-extrabold text-[#F4F2EC] tracking-tight">
                                {initials}
                              </span>
                            </div>
                          )}
                          {portraitMode === 'emblem' && (
                            <div className="w-28 h-28 clip-kickoff bg-[#F4F2EC] text-[#0E1220] flex flex-col items-center justify-center border-2 border-[#FF4D2A]">
                              <span className="material-symbols-outlined text-5xl filled text-[#FF4D2A]" aria-hidden="true">
                                sports_soccer
                              </span>
                              <span className="font-mono text-[10px] font-bold tracking-widest">
                                IVRY 94
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Identity Name + Strictly Observed Real Stats */}
                        <div className="flex flex-col gap-3">
                          <div className="border-b border-[#F4F2EC]/20 pb-2.5">
                            <h2 className="font-athletic uppercase text-4xl font-extrabold leading-none text-[#F4F2EC] truncate">
                              {pseudo.trim() || activePlayer.pseudo}
                            </h2>
                            <p className="font-mono text-[11px] text-[#C7D0E2] mt-1">
                              {building} · Ch. {room.trim() || activePlayer.room} · {styleBadge}
                            </p>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                              <span className="text-[#8C99B3]">Stats réelles observées</span>
                              <span className="text-[#FF4D2A] font-bold">
                                {observedStats.evolutionTier}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-2 bg-[#0E1220]/85 border border-[#F4F2EC]/12 p-2.5 text-center tabular-nums">
                              <div>
                                <div className="font-mono text-[9px] text-[#8C99B3]">MJ</div>
                                <div className="font-athletic text-2xl font-extrabold text-[#F4F2EC]">
                                  {observedStats.matchesPlayed}
                                </div>
                              </div>
                              <div>
                                <div className="font-mono text-[9px] text-[#8C99B3]">V</div>
                                <div className="font-athletic text-2xl font-extrabold text-[#F4F2EC]">
                                  {observedStats.wins}
                                </div>
                              </div>
                              <div>
                                <div className="font-mono text-[9px] text-[#8C99B3]">BP</div>
                                <div className="font-athletic text-2xl font-extrabold text-[#F4F2EC]">
                                  {observedStats.goalsFor}
                                </div>
                              </div>
                              <div>
                                <div className="font-mono text-[9px] text-[#8C99B3]">PTS</div>
                                <div className="font-athletic text-2xl font-extrabold text-[#FF4D2A]">
                                  {observedStats.points}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Right Controls & Paired Ivry Pass */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                        ÉTAPE 03 · RÉVÉLATION IDENTITÉ NUMÉRIQUE
                      </span>
                      <h1 className="font-athletic uppercase text-4xl sm:text-6xl font-extrabold leading-[0.92] text-[#F4F2EC]">
                        Ta carte &amp; ton Pass sont prêts
                      </h1>
                      <p className="font-body text-sm sm:text-base text-[#C7D0E2] max-w-xl">
                        Survole ta carte pour l&apos;effet métallique, choisis ton visuel (sans
                        photo obligatoire) puis passe au vestiaire pour sélectionner ton club.
                      </p>
                    </div>

                    {/* Optional Visual Mode Selector */}
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8C99B3]">
                        Visuel de carte (portrait facultatif)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'jersey' as PortraitMode, label: 'Maillot Club' },
                          { id: 'initials' as PortraitMode, label: `Initiales (${initials})` },
                          { id: 'emblem' as PortraitMode, label: 'Emblème Ivry 94' },
                        ].map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => {
                              gameAudio.playHoverTick();
                              setPortraitMode(mode.id);
                            }}
                            className={`px-3.5 py-2 clip-kickoff-sm font-mono text-xs font-bold transition-colors cursor-pointer ${
                              portraitMode === mode.id
                                ? 'bg-[#F4F2EC] text-[#0E1220]'
                                : 'bg-[#161C30] text-[#C7D0E2] hover:text-white border border-[#F4F2EC]/12'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <IvryOfficialPass
                      pseudo={pseudo.trim() || activePlayer.pseudo}
                      room={room.trim() || activePlayer.room}
                      building={building}
                      poule={activePlayer.poule}
                      passCode={passCode}
                      position={position}
                      styleBadge={styleBadge}
                      clubName={selectedClub.name}
                    />

                    <div className="flex flex-wrap items-center gap-3">
                      <KickoffButton
                        variant="vermilion"
                        size="lg"
                        onClick={() => setStage('team-select')}
                      >
                        <span>Choisir mon équipe</span>
                        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </KickoffButton>

                      <KickoffButton
                        variant="ghost"
                        onClick={triggerIdentityReveal}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          replay
                        </span>
                        <span>Rejouer la révélation</span>
                      </KickoffButton>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                STAGE 4: SÉLECTION DE SON ÉQUIPE (CONSOLE GRID)
               ============================================================== */}
            {stage === 'team-select' && (
              <motion.section
                key="team-select"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={{ duration: MOTION_TIMINGS.panel, ease: MOTION_CURVES.TRAJECTORY }}
                className="relative flex-1 flex items-center min-h-[calc(100vh-8rem)] bg-[#0E1220] overflow-hidden"
              >
                <div aria-hidden="true" className="absolute inset-0 ivry-pitch-mesh opacity-35" />

                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col gap-6">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F4F2EC]/12 pb-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                        ÉTAPE 04 · SÉLECTION DES ÉQUIPES · CLAVIER ← →
                      </span>
                      <h1 className="font-athletic uppercase text-4xl sm:text-5xl font-extrabold leading-none text-[#F4F2EC]">
                        Verrouille ton club pour la soirée
                      </h1>
                    </div>
                    <span className="font-mono text-xs text-[#C7D0E2]">
                      8 clubs européens · Sélection synchronisée au tournoi
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left 8-Club Console Selector Grid */}
                    <div
                      className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3"
                      role="radiogroup"
                      aria-label="Sélection des clubs européens"
                    >
                      {state.clubs.map((club) => {
                        const isFocused = club.id === selectedClub.id;
                        const owner = state.players.find((p) => p.id === club.ownerId);
                        return (
                          <button
                            key={club.id}
                            type="button"
                            role="radio"
                            aria-checked={isFocused}
                            onMouseEnter={() => gameAudio.playHoverTick()}
                            onClick={() => {
                              gameAudio.playHoverTick();
                              setSelectedClubId(club.id);
                            }}
                            className={`relative p-4 clip-kickoff-sm flex flex-col items-center gap-2.5 text-center transition-colors cursor-pointer ${
                              isFocused
                                ? 'bg-[#1D2642] text-[#F4F2EC]'
                                : 'bg-[#161C30]/85 text-[#B4C0D8] hover:bg-[#1A223B]'
                            }`}
                          >
                            {/* Sliding Tactical Focus Frame (BUCK Cursor) */}
                            {isFocused && (
                              <motion.span
                                layoutId="club-cursor"
                                transition={{ duration: 0.18, ease: MOTION_CURVES.STRIKE }}
                                className="pointer-events-none absolute inset-0 border-2 border-[#FF4D2A] clip-kickoff-sm"
                              />
                            )}
                            {isFocused && (
                              <span
                                aria-hidden="true"
                                className="absolute top-0 inset-x-0 h-1 bg-[#FF4D2A]"
                              />
                            )}

                            <FootballJerseyCrest clubId={club.id} size={62} />

                            <div className="flex flex-col items-center leading-tight min-w-0 w-full">
                              <span className="font-athletic uppercase text-xl font-extrabold truncate w-full">
                                {club.shortName}
                              </span>
                              <span className="font-mono text-[10px] text-[#8C99B3] truncate w-full">
                                {club.countryCode} · ★ {club.stars}
                              </span>
                              <span
                                className={`font-mono text-[10px] mt-1 truncate w-full ${
                                  owner?.id === activePlayer.id
                                    ? 'text-[#FF4D2A] font-bold'
                                    : 'text-[#C8E6FF]/80'
                                }`}
                              >
                                {owner
                                  ? owner.id === activePlayer.id
                                    ? 'Ton club actuel'
                                    : owner.shortName
                                  : 'Libre'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Selected Club Tactical Inspection Panel */}
                    <div className="lg:col-span-5 clip-kickoff bg-[#161C30] border border-[#F4F2EC]/18 p-6 flex flex-col gap-5 shadow-2xl">
                      <div className="flex items-center gap-4 border-b border-[#F4F2EC]/12 pb-4">
                        <motion.div
                          key={selectedClub.id}
                          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, rotate: -4 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={{ duration: 0.18, ease: MOTION_CURVES.STRIKE }}
                          className="w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(244,242,236,0.18)_0%,rgba(244,242,236,0.03)_62%,transparent_75%)] flex items-center justify-center shrink-0"
                        >
                          <FootballJerseyCrest clubId={selectedClub.id} size={86} />
                        </motion.div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF4D2A]">
                            {selectedClub.league} · ★ {selectedClub.stars}
                          </span>
                          <h2 className="font-athletic uppercase text-4xl font-extrabold leading-none text-[#F4F2EC] truncate">
                            {selectedClub.name}
                          </h2>
                          <span className="font-mono text-xs text-[#C8E6FF] mt-1">
                            Titulaire : {pseudo.trim() || activePlayer.pseudo}
                          </span>
                        </div>
                      </div>

                      {/* Animated ATT / MIL / DEF Tactical Bars */}
                      <div className="flex flex-col gap-3.5">
                        {[
                          { label: 'ATT · Attaque', val: selectedClub.att },
                          { label: 'MIL · Milieu', val: selectedClub.mid },
                          { label: 'DEF · Défense', val: selectedClub.def },
                        ].map((metric) => (
                          <div key={metric.label} className="flex flex-col gap-1">
                            <div className="flex items-center justify-between font-mono text-xs">
                              <span className="text-[#C7D0E2]">{metric.label}</span>
                              <span className="font-bold text-[#F4F2EC] tabular-nums">
                                {metric.val}
                              </span>
                            </div>
                            <div className="h-2.5 bg-[#0E1220] overflow-hidden">
                              <motion.div
                                initial={false}
                                animate={{ width: `${metric.val}%` }}
                                transition={{ duration: 0.26, ease: MOTION_CURVES.STRIKE }}
                                className="h-full bg-gradient-to-r from-[#FF4D2A] to-[#FF7A59]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 flex flex-col gap-2.5">
                        <KickoffButton
                          variant="vermilion"
                          size="lg"
                          className="w-full"
                          onClick={handleLockClub}
                        >
                          <span>Verrouiller {selectedClub.shortName} &amp; tirer l&apos;affiche</span>
                          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                            sports_soccer
                          </span>
                        </KickoffButton>

                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playBackSweep();
                            setStage('identity');
                          }}
                          className="w-full py-2 font-mono text-xs text-[#9AA7C0] hover:text-[#F4F2EC] transition-colors cursor-pointer"
                        >
                          ← Revenir à ma carte joueur
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                STAGE 5: TRANSITION CINÉMATOGRAPHIQUE (18° MATCH CUT)
               ============================================================== */}
            {stage === 'cinematic-cut' && (
              <motion.section
                key="cinematic-cut"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                aria-label="Transition cinématographique Jour de Match"
                className="relative flex-1 flex items-center justify-center min-h-[calc(100vh-8rem)] bg-[#0E1220] overflow-hidden"
              >
                {/* Three 18-degree Kinetic Blades */}
                {!reducedMotion && (
                  <>
                    <motion.div
                      initial={{ x: '-120%' }}
                      animate={{ x: '130%' }}
                      transition={{ duration: 0.85, ease: MOTION_CURVES.MATCH_CUT }}
                      className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/2 bg-[#FF4D2A] skew-x-[-18deg]"
                    />
                    <motion.div
                      initial={{ x: '-120%' }}
                      animate={{ x: '130%' }}
                      transition={{ duration: 0.9, delay: 0.12, ease: MOTION_CURVES.MATCH_CUT }}
                      className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/4 bg-[#F4F2EC] skew-x-[-18deg]"
                    />
                    <motion.div
                      initial={{ x: '130%' }}
                      animate={{ x: '-120%' }}
                      transition={{ duration: 0.95, delay: 0.22, ease: MOTION_CURVES.MATCH_CUT }}
                      className="pointer-events-none absolute inset-y-0 -right-1/4 w-1/3 bg-[#161C30] border-l-4 border-[#C8E6FF] skew-x-[-18deg]"
                    />
                  </>
                )}

                <div className="relative z-10 flex flex-col items-center text-center px-6 gap-4">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-[#FF4D2A]">
                    MATCH CUT · SALLE COMMUNE B2 · PS5 #1
                  </span>
                  <motion.h1
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9, skewX: -12 }}
                    animate={{ opacity: 1, scale: 1, skewX: -8 }}
                    transition={{ duration: 0.35, ease: MOTION_CURVES.STRIKE }}
                    className="font-athletic uppercase text-6xl sm:text-8xl font-extrabold leading-none text-[#F4F2EC]"
                  >
                    JOUR DE MATCH
                  </motion.h1>
                  <span className="font-athletic uppercase text-2xl sm:text-3xl font-bold tracking-wider text-[#C8E6FF]">
                    {selectedClub.shortName} <span className="text-[#FF4D2A]">VS</span>{' '}
                    {matchedOpponent.club.shortName}
                  </span>

                  <button
                    type="button"
                    onClick={() => setStage('opponent-reveal')}
                    className="mt-4 font-mono text-xs text-[#9AA7C0] hover:text-[#F4F2EC] underline underline-offset-4 cursor-pointer"
                  >
                    Passer directement au face-à-face
                  </button>
                </div>
              </motion.section>
            )}

            {/* ==============================================================
                STAGE 6: RÉVÉLATION DE SON ADVERSAIRE (DUEL STAGE)
               ============================================================== */}
            {stage === 'opponent-reveal' && (
              <motion.section
                key="opponent-reveal"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.34, ease: MOTION_CURVES.TRAJECTORY }}
                className="relative flex-1 flex items-center min-h-[calc(100vh-8rem)] overflow-hidden"
              >
                <img
                  src={IVRY_GAME_ASSETS.rivalryStage}
                  alt="Rond central mouillé sous deux faisceaux opposés vermillon et blanc glacé"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0E1220] via-[#0E1220]/76 to-[#0E1220]/62"
                />

                <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col gap-6">
                  {/* Top Match Header */}
                  <div className="flex flex-col items-center text-center gap-1.5">
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#FF4D2A]">
                      ÉTAPE 06 · TON PREMIER MATCH OFFICIEL
                    </span>
                    <h1 className="font-athletic uppercase text-5xl sm:text-6xl font-extrabold leading-none text-[#F4F2EC]">
                      Affiche de la Poule {activePlayer.poule}
                    </h1>
                    <p className="font-mono text-xs sm:text-sm text-[#D8E0F0]">
                      {matchedOpponent.kickoffTime} · {matchedOpponent.station} · Salle Commune B2 ·
                      Entrée 0 € · Récompense finale secrète
                    </p>
                  </div>

                  {/* Centerpiece Split Duel Stage */}
                  <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-stretch">
                    {/* YOU Corner (Vermilion Beam) */}
                    <motion.div
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.36, ease: MOTION_CURVES.STRIKE }}
                      className="md:col-span-5 clip-kickoff bg-[#161C30]/92 border-t-4 border-[#FF4D2A] p-6 flex items-center gap-5 shadow-2xl"
                    >
                      <div className="w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(255,77,42,0.22)_0%,rgba(244,242,236,0.08)_52%,transparent_76%)] flex items-center justify-center shrink-0">
                        <FootballJerseyCrest clubId={selectedClub.id} size={88} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FF4D2A]">
                          TOI · {passCode}
                        </span>
                        <h2 className="font-athletic uppercase text-4xl font-extrabold leading-none text-[#F4F2EC] truncate">
                          {pseudo.trim() || activePlayer.pseudo}
                        </h2>
                        <span className="font-body text-sm font-semibold text-[#D8E0F0] mt-1">
                          {selectedClub.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#8C99B3]">
                          {building} · Ch. {room.trim() || activePlayer.room} · {position}
                        </span>
                      </div>
                    </motion.div>

                    {/* Center VS Emblem */}
                    <div className="md:col-span-1 flex items-center justify-center">
                      <div className="w-16 h-16 clip-kickoff-sm bg-[#F4F2EC] text-[#0E1220] flex items-center justify-center shadow-xl border-2 border-[#FF4D2A]">
                        <span className="font-athletic uppercase text-3xl font-extrabold">VS</span>
                      </div>
                    </div>

                    {/* RIVAL Corner (Ice Spotlight Beam) */}
                    <motion.div
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 28 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.36, ease: MOTION_CURVES.STRIKE }}
                      className="md:col-span-5 clip-kickoff bg-[#161C30]/92 border-t-4 border-[#C8E6FF] p-6 flex items-center justify-end text-right gap-5 shadow-2xl"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C8E6FF]">
                          ADVERSAIRE · POULE {matchedOpponent.player.poule}
                        </span>
                        <h2 className="font-athletic uppercase text-4xl font-extrabold leading-none text-[#F4F2EC] truncate">
                          {matchedOpponent.player.pseudo}
                        </h2>
                        <span className="font-body text-sm font-semibold text-[#D8E0F0] mt-1">
                          {matchedOpponent.club.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#8C99B3]">
                          {matchedOpponent.player.building} · Ch. {matchedOpponent.player.room} ·{' '}
                          {matchedOpponent.player.pos}
                        </span>
                      </div>
                      <div className="w-24 h-24 rounded-full bg-[radial-gradient(circle,rgba(200,230,255,0.22)_0%,rgba(244,242,236,0.08)_52%,transparent_76%)] flex items-center justify-center shrink-0">
                        <FootballJerseyCrest clubId={matchedOpponent.club.id} size={88} />
                      </div>
                    </motion.div>
                  </div>

                  {/* Head-to-Head Tactical Comparison */}
                  <div className="clip-kickoff-sm bg-[#161C30]/92 border border-[#F4F2EC]/14 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                    {[
                      {
                        label: 'ATT · Attaque',
                        mine: selectedClub.att,
                        rival: matchedOpponent.club.att,
                        delta: matchedOpponent.attDelta,
                      },
                      {
                        label: 'MIL · Milieu',
                        mine: selectedClub.mid,
                        rival: matchedOpponent.club.mid,
                        delta: matchedOpponent.midDelta,
                      },
                      {
                        label: 'DEF · Défense',
                        mine: selectedClub.def,
                        rival: matchedOpponent.club.def,
                        delta: matchedOpponent.defDelta,
                      },
                    ].map((row) => (
                      <div key={row.label} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="font-bold text-[#FF4D2A]">{row.mine}</span>
                          <span className="text-[#C7D0E2]">{row.label}</span>
                          <span className="font-bold text-[#C8E6FF]">{row.rival}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 h-2">
                          <div className="bg-[#0E1220] flex justify-end overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${row.mine}%` }}
                              transition={{ duration: 0.4, ease: MOTION_CURVES.STRIKE }}
                              className="h-full bg-[#FF4D2A]"
                            />
                          </div>
                          <div className="bg-[#0E1220] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${row.rival}%` }}
                              transition={{ duration: 0.4, ease: MOTION_CURVES.STRIKE }}
                              className="h-full bg-[#C8E6FF]"
                            />
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-center text-[#8C99B3]">
                          Écart : {row.delta > 0 ? `+${row.delta}` : row.delta === 0 ? 'Égalité' : row.delta}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Final Actions */}
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <KickoffButton
                      variant="vermilion"
                      size="lg"
                      onClick={onOpenEngine}
                    >
                      <span>Ouvrir le Hub Tournoi (20 écrans)</span>
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        sports_esports
                      </span>
                    </KickoffButton>

                    <KickoffButton
                      variant="chalk"
                      size="lg"
                      onClick={() => goToStage('cinematic-cut')}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        movie
                      </span>
                      <span>Rejouer la cinématique</span>
                    </KickoffButton>

                    <KickoffButton
                      variant="ghost"
                      size="lg"
                      onClick={() => setStage('team-select')}
                    >
                      <span>Changer d&apos;équipe</span>
                    </KickoffButton>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* BOTTOM CONSOLE CONTROLLER HUD BAR */}
        <footer className="sticky bottom-0 z-30 bg-[#0A0E19]/95 backdrop-blur-md border-t border-[#F4F2EC]/12 px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left Controller / Keyboard Hints */}
          <div className="hidden sm:flex items-center gap-4 font-mono text-[11px] text-[#8C99B3]">
            <span>
              <strong className="text-[#F4F2EC]">[← →]</strong> Clubs
            </span>
            <span>
              <strong className="text-[#F4F2EC]">[Entrée]</strong> Continuer
            </span>
            <span>
              <strong className="text-[#F4F2EC]">[Échap]</strong> Retour
            </span>
            <span>
              <strong className="text-[#F4F2EC]">[M]</strong> Son
            </span>
            <span>
              <strong className="text-[#F4F2EC]">[R]</strong> Mouvement réduit
            </span>
          </div>

          {/* Right Compact Controls: Sound, Reduced Motion, Creative DNA Drawer */}
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className="px-2.5 py-1.5 clip-kickoff-sm bg-[#161C30] hover:bg-[#1E2742] border border-[#F4F2EC]/15 font-mono text-[11px] font-bold text-[#F4F2EC] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px] text-[#FF4D2A]" aria-hidden="true">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
              <span>{soundEnabled ? 'Son ON' : 'Son OFF'}</span>
            </button>

            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-pressed={reducedMotion}
              className="px-2.5 py-1.5 clip-kickoff-sm bg-[#161C30] hover:bg-[#1E2742] border border-[#F4F2EC]/15 font-mono text-[11px] font-bold text-[#F4F2EC] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px] text-[#C8E6FF]" aria-hidden="true">
                motion_photos_paused
              </span>
              <span>{reducedMotion ? 'Mouvement réduit' : 'Motion 60fps'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                gameAudio.playHoverTick();
                openCloudDrawer('sheets');
              }}
              className="px-3 py-1.5 clip-kickoff-sm bg-[#161C30] hover:bg-[#1E2742] border border-[#34A853]/55 hover:border-[#34A853] font-mono text-[11px] font-bold text-[#F4F2EC] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px] text-[#34A853]" aria-hidden="true">
                table_view
              </span>
              <span>{cloudUser ? 'Cloud & Sheets ✓' : 'Cloud & Sheets'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                gameAudio.playHoverTick();
                setDnaDrawerOpen(true);
              }}
              className="px-3 py-1.5 clip-kickoff-sm bg-[#F4F2EC] text-[#0E1220] hover:bg-white font-mono text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px] text-[#FF4D2A]" aria-hidden="true">
                palette
              </span>
              <span>Dossier DNA</span>
            </button>

            {onOpenLegacyDossier && (
              <button
                type="button"
                onClick={onOpenLegacyDossier}
                className="hidden xl:inline-flex px-2.5 py-1.5 font-mono text-[11px] text-[#8C99B3] hover:text-[#F4F2EC] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Campagne
              </button>
            )}
          </div>
        </footer>

        <CreativeDnaDrawer
          open={dnaDrawerOpen}
          onClose={() => setDnaDrawerOpen(false)}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={toggleReducedMotion}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
        />
      </div>
    </MotionConfig>
  );
}
