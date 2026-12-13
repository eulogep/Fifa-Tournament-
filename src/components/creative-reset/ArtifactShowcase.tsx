import React, { useMemo, useState } from 'react';
import {
  ART_DIRECTIONS,
  ARTIFACT_LIST,
  AUDIOVISUAL_CAMPAIGN,
  CLUB_KIT_COLORS,
  RESET_IMAGES,
  type ArtDirectionSpec,
  type ArtifactId,
} from '../../data/creativeResetData';
import { useTournament } from '../../context/TournamentContext';
import { computeObservedPlayerStats } from '../../utils/creativeResetLogic';

interface ArtifactShowcaseProps {
  direction: ArtDirectionSpec;
  activeArtifact: ArtifactId;
  onSelectArtifact: (id: ArtifactId) => void;
  onOpenEngine: () => void;
}

function FootballJerseyCrest({
  primary,
  secondary,
  code,
  size = 84,
}: {
  primary: string;
  secondary: string;
  code: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-md"
    >
      {/* European football jersey silhouette */}
      <path
        d="M36 22L20 34L10 56L26 64L33 48V104H87V48L94 64L110 56L100 34L84 22L72 30C64 34 56 34 48 30L36 22Z"
        fill={primary}
        stroke={secondary}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Diagonal stripe detail */}
      <path d="M33 66L87 44V56L33 78V66Z" fill={secondary} fillOpacity="0.88" />
      {/* Collar V */}
      <path
        d="M46 25C52 33 68 33 74 25"
        stroke={secondary}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <text
        x="60"
        y="93"
        textAnchor="middle"
        fill={primary === '#F8FAFC' ? '#0F172A' : '#FFFFFF'}
        fontSize="14"
        fontWeight="800"
        fontFamily="JetBrains Mono, monospace"
      >
        {code}
      </text>
    </svg>
  );
}

function MinimalQrSvg({ fg, bg }: { fg: string; bg: string }) {
  const cells = [
    1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1,
    1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1,
    1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
    1, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1,
    1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
    1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1,
    0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0,
    1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1,
    1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0,
    1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1,
    1, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0,
    1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1,
  ];
  return (
    <svg width="92" height="92" viewBox="0 0 13 13" aria-label="Code QR du pass joueur">
      <rect width="13" height="13" fill={bg} />
      {cells.map((v, i) =>
        v ? (
          <rect
            key={i}
            x={i % 13}
            y={Math.floor(i / 13)}
            width="1"
            height="1"
            fill={fg}
          />
        ) : null,
      )}
    </svg>
  );
}

export function ArtifactShowcase({
  direction,
  activeArtifact,
  onSelectArtifact,
  onOpenEngine,
}: ArtifactShowcaseProps) {
  const {
    state,
    activePlayer,
    getPlayerClub,
    getStandings,
    toggleClubReservation,
    drawNextPlayer,
    resetDraw,
    adjustMatchScore,
    cycleActivePlayer,
    showToast,
  } = useTournament();

  const [portraitMode, setPortraitMode] = useState<'maillot' | 'initiales' | 'silhouette'>('maillot');
  const [cardVariant, setCardVariant] = useState<'evolution' | 'souvenir'>('evolution');
  const [selectedMatchId, setSelectedMatchId] = useState<string>(state.matches[0]?.id ?? 'm1');
  const [trailerBeatIndex, setTrailerBeatIndex] = useState<number>(0);

  const isLight = direction.palette.isLight;
  const isClubHouse = direction.id === 'club-house-98';
  const isTunnel = direction.id === 'tunnel-90';

  const activeClub = getPlayerClub(activePlayer.id) ?? state.clubs[0];
  const kit = CLUB_KIT_COLORS[activeClub.id] ?? { primary: '#1E293B', secondary: '#E8B931', code: 'RES' };
  const observed = useMemo(
    () => computeObservedPlayerStats(activePlayer.id, state.matches),
    [activePlayer.id, state.matches],
  );

  const selectedMatch = state.matches.find((m) => m.id === selectedMatchId) ?? state.matches[0];
  const homePlayer = state.players.find((p) => p.id === selectedMatch.homePlayerId) ?? state.players[0];
  const awayPlayer = state.players.find((p) => p.id === selectedMatch.awayPlayerId) ?? state.players[1];
  const homeClub = getPlayerClub(homePlayer.id) ?? state.clubs[0];
  const awayClub = getPlayerClub(awayPlayer.id) ?? state.clubs[1];
  const homeKit = CLUB_KIT_COLORS[homeClub.id] ?? { primary: '#F8FAFC', secondary: '#E8B931', code: 'HOM' };
  const awayKit = CLUB_KIT_COLORS[awayClub.id] ?? { primary: '#004170', secondary: '#DA291C', code: 'AWY' };

  const standingsA = getStandings('A');
  const standingsB = getStandings('B');
  const drawnPlayers = state.players.slice(0, state.drawnCount);
  const nextDrawPlayer = state.players[state.drawnCount] ?? null;
  const trailerSpec = AUDIOVISUAL_CAMPAIGN[0];

  const cardBg = isLight
    ? 'bg-white text-[#141518] border border-black/15'
    : isClubHouse
      ? 'bg-[#133126] text-[#F3EFE6] border border-[#F3EFE6]/15'
      : 'bg-[#121720] text-[#F4F6F9] border border-white/12';

  const mutedText = isLight
    ? 'text-[#525660]'
    : isClubHouse
      ? 'text-[#B2C6BC]'
      : 'text-[#9AA6B8]';

  const primaryBtnStyle: React.CSSProperties = {
    backgroundColor: direction.palette.accent,
    color: direction.id === 'tunnel-90' ? '#0A0D12' : '#FFFFFF',
  };

  const handleCopyInvite = () => {
    const text = `Convocation Residence Cup — ${activePlayer.pseudo} (${activePlayer.building}, Ch. ${activePlayer.room}). Vendredi 20h30 · Salon Commun · 0 € gratuit · 8 joueurs · 1 récompense secrète. Choisis ton club FIFA avant le coup d'envoi !`;
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast('Texte d’invitation WhatsApp / DM copié');
  };

  return (
    <div className="space-y-8">
      {/* Artifact Selector Bar (12 Mandatory High-Fidelity Deliverables) */}
      <div
        className={`rounded-xl p-4 ${
          isLight
            ? 'bg-white border border-black/12'
            : isClubHouse
              ? 'bg-[#133126] border border-[#F3EFE6]/14'
              : 'bg-[#121720] border border-white/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <p className={`text-xs font-mono ${mutedText}`}>
              12 concepts haute fidélité · {direction.codeName} · Connectés au moteur réel
            </p>
            <h2 className={`text-xl font-bold mt-0.5 ${direction.typography.displayClass}`}>
              Galerie interactive des écrans & supports
            </h2>
          </div>
          <button
            type="button"
            onClick={cycleActivePlayer}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isLight
                ? 'border-black/15 text-[#141518] hover:bg-black/5'
                : 'border-white/15 text-white hover:bg-white/10'
            }`}
          >
            Aperçu joueur : {activePlayer.pseudo} ({activeClub.shortName})
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Liste des 12 artefacts haute fidélité"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2"
        >
          {ARTIFACT_LIST.map((art) => {
            const active = activeArtifact === art.id;
            return (
              <button
                key={art.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectArtifact(art.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap truncate ${
                  active
                    ? ''
                    : isLight
                      ? 'bg-[#EFECE6]/70 text-[#141518] hover:bg-[#EFECE6]'
                      : 'bg-white/5 text-white/80 hover:bg-white/10'
                }`}
                style={active ? primaryBtnStyle : undefined}
              >
                <span className="font-mono opacity-75 mr-1.5">{art.num}</span>{' '}
                <span>{art.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main High-Fidelity Canvas */}
      <div className="animate-reveal" key={`${direction.id}-${activeArtifact}`}>
        {/* 01. ACCUEIL DESKTOP */}
        {activeArtifact === 'accueil-desktop' && (
          <section
            aria-label="Concept 01 : Page d'accueil Desktop"
            className="rounded-2xl overflow-hidden border"
            style={{
              backgroundColor: direction.palette.canvas,
              borderColor: direction.palette.border,
              color: direction.palette.textPrimary,
            }}
          >
            {/* Simulated Desktop Hero */}
            <div className="relative min-h-[520px] flex flex-col justify-between">
              <img
                src={direction.heroImage}
                alt={`Visuel principal de la direction ${direction.codeName}`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: isLight
                    ? 'linear-gradient(95deg, rgba(239,236,230,0.96) 0%, rgba(239,236,230,0.82) 48%, rgba(20,21,24,0.28) 100%)'
                    : isClubHouse
                      ? 'linear-gradient(95deg, rgba(12,35,27,0.95) 0%, rgba(12,35,27,0.78) 52%, rgba(12,35,27,0.28) 100%)'
                      : 'linear-gradient(95deg, rgba(10,13,18,0.96) 0%, rgba(10,13,18,0.78) 52%, rgba(10,13,18,0.25) 100%)',
                }}
              />

              {/* Clean 3-zone inner preview header */}
              <div
                className="relative z-10 flex items-center justify-between gap-6 px-8 py-5 border-b"
                style={{
                  borderColor: direction.palette.border,
                  background: isLight
                    ? 'linear-gradient(to bottom, rgba(239,236,230,0.92), rgba(239,236,230,0.68))'
                    : 'linear-gradient(to bottom, rgba(10,13,18,0.82), rgba(10,13,18,0.35))',
                }}
              >
                <span className={`text-xl font-extrabold tracking-tight ${direction.typography.displayClass}`}>
                  RESIDENCE CUP
                </span>
                <div className="hidden md:flex items-center gap-6 text-xs font-medium opacity-85">
                  <span>Tournoi</span>
                  <span>Équipes FIFA</span>
                  <span>Tirage</span>
                  <span>Classement</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectArtifact('choix-equipe')}
                  className="px-4 py-2 text-xs font-bold rounded-md whitespace-nowrap shrink-0"
                  style={primaryBtnStyle}
                >
                  Réserver ma place
                </button>
              </div>

              {/* Hero Focal Statement — 5-Second Clarity */}
              <div className="relative z-10 px-8 py-12 max-w-2xl space-y-5">
                <p className="text-xs font-mono tracking-wider opacity-85">
                  VENDREDI 20H30 · SALON COMMUN · ENTRÉE 0 € · EA SPORTS FC 25
                </p>
                <h3
                  className={`text-5xl md:text-6xl font-extrabold leading-[0.95] text-balance ${direction.typography.displayClass}`}
                >
                  {direction.id === 'tunnel-90' && 'LA NUIT FIFA DE LA RÉSIDENCE.'}
                  {direction.id === 'cage-rush' && '8 VOISINS. 1 MANETTE. ZÉRO EXCUSE.'}
                  {direction.id === 'club-house-98' && 'Le tournoi FIFA de la résidence.'}
                </h3>
                <p className={`text-base max-w-lg leading-relaxed ${mutedText}`}>
                  8 places seulement, 2 poules en direct sur grand écran, ta carte joueur personnalisée et une récompense gardée secrète jusqu’au coup de sifflet final. 100 % gratuit, ouvert à tous les niveaux.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectArtifact('choix-equipe')}
                    className={`px-6 py-3.5 text-sm font-bold transition-transform active:scale-95 whitespace-nowrap ${
                      isTunnel ? 'clip-angle-60' : 'rounded-lg'
                    }`}
                    style={primaryBtnStyle}
                  >
                    Choisir mon club (0 €)
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectArtifact('carte-joueur')}
                    className={`px-5 py-3.5 text-sm font-semibold rounded-lg border whitespace-nowrap ${
                      isLight
                        ? 'border-black/25 text-[#141518] hover:bg-black/5'
                        : 'border-white/25 text-white hover:bg-white/10'
                    }`}
                  >
                    Voir ma carte joueur
                  </button>
                </div>
              </div>

              {/* Bottom 4-column factual event bar (not floating pills) */}
              <div
                className="relative z-10 grid grid-cols-2 md:grid-cols-4 border-t"
                style={{
                  borderColor: direction.palette.border,
                  backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(10,13,18,0.82)',
                }}
              >
                {[
                  { k: 'Inscription', v: '0 € · Gratuit' },
                  { k: 'Format', v: '8 joueurs · 2 poules' },
                  { k: 'Lieu', v: 'Salon Commun · PS5' },
                  { k: 'Trophée', v: 'Récompense secrète' },
                ].map((item) => (
                  <div key={item.k} className="px-6 py-4 border-r last:border-r-0" style={{ borderColor: direction.palette.border }}>
                    <p className={`text-[11px] font-mono ${mutedText}`}>{item.k}</p>
                    <p className="text-sm font-bold mt-0.5 tabular-nums">{item.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 02. ACCUEIL MOBILE */}
        {activeArtifact === 'accueil-mobile' && (
          <section
            aria-label="Concept 02 : Page d'accueil Mobile"
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-5 flex justify-center">
              {/* 390px Mobile Frame */}
              <div
                className="w-[360px] sm:w-[390px] rounded-[28px] overflow-hidden border shadow-2xl"
                style={{
                  backgroundColor: direction.palette.canvas,
                  borderColor: direction.palette.border,
                  color: direction.palette.textPrimary,
                }}
              >
                <div className="px-5 py-3.5 flex items-center justify-between border-b" style={{ borderColor: direction.palette.border }}>
                  <span className={`text-base font-extrabold ${direction.typography.displayClass}`}>
                    RESIDENCE CUP
                  </span>
                  <span className="text-xs font-mono opacity-80">0 € · VEN. 20H30</span>
                </div>

                <div className="relative h-64 overflow-hidden">
                  <img
                    src={direction.heroImage}
                    alt="Accueil mobile football gaming"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: isLight
                        ? 'linear-gradient(to top, #EFECE6 8%, rgba(239,236,230,0.3) 65%, transparent 100%)'
                        : 'linear-gradient(to top, rgba(10,13,18,0.96) 8%, rgba(10,13,18,0.35) 65%, transparent 100%)',
                    }}
                  />
                  <div className="absolute bottom-4 left-5 right-5">
                    <p className="text-[11px] font-mono opacity-85">SALON COMMUN · GRAND ÉCRAN</p>
                    <h3 className={`text-3xl font-extrabold leading-none mt-1 ${direction.typography.displayClass}`}>
                      PRENDS LA MANETTE.
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <p className={`text-sm leading-relaxed ${mutedText}`}>
                    Tournoi FC 25 entre résidents. 8 places, tirage en direct, carte joueur et lot secret. Gratuit.
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectArtifact('choix-equipe')}
                    className="w-full py-3.5 text-sm font-bold rounded-lg"
                    style={primaryBtnStyle}
                  >
                    Je m’inscris gratuitement
                  </button>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    {[
                      { label: 'Inscrits', val: '8 / 8' },
                      { label: 'Matchs', val: '6 min' },
                      { label: 'Prix', val: '0 €' },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="py-2.5 px-2 rounded-lg border"
                        style={{
                          backgroundColor: direction.palette.surface,
                          borderColor: direction.palette.border,
                        }}
                      >
                        <p className="text-base font-bold font-mono tabular-nums">{kpi.val}</p>
                        <p className={`text-[11px] ${mutedText}`}>{kpi.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Mobile Bottom Nav Preview (<15% height) */}
                  <div
                    className="grid grid-cols-4 pt-3 border-t text-center text-[11px] font-medium"
                    style={{ borderColor: direction.palette.border }}
                  >
                    <button type="button" onClick={() => onSelectArtifact('accueil-mobile')} style={{ color: direction.palette.accent }}>
                      Accueil
                    </button>
                    <button type="button" onClick={() => onSelectArtifact('choix-equipe')} className="opacity-75">
                      Clubs
                    </button>
                    <button type="button" onClick={() => onSelectArtifact('tirage')} className="opacity-75">
                      Tirage
                    </button>
                    <button type="button" onClick={() => onSelectArtifact('carte-joueur')} className="opacity-75">
                      Ma Carte
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={`lg:col-span-7 rounded-2xl p-6 space-y-4 ${cardBg}`}>
              <p className={`text-xs font-mono ${mutedText}`}>Ergonomie mobile & performance</p>
              <h3 className={`text-2xl font-bold ${direction.typography.displayClass}`}>
                Conçu pour un clic depuis WhatsApp en moins de 5 secondes
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Sur téléphone, un étudiant décide en 3 secondes si l’événement a l’air cool ou scolaire. Le visuel d’arène football gaming, la mention « 0 € » et le bouton unique « Je m’inscris gratuitement » tiennent au-dessus de la ligne de flottaison, sans aucune vidéo lourde ni effet WebGL qui ferait ramer un smartphone.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border" style={{ borderColor: direction.palette.border }}>
                  <p className="text-sm font-bold">Budget poids & batterie</p>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                    1 image héro compressée, zéro shader GPU continu, animations uniquement sur transform/opacity (&lt; 200 ms).
                  </p>
                </div>
                <div className="p-4 rounded-xl border" style={{ borderColor: direction.palette.border }}>
                  <p className="text-sm font-bold">Parcours en 2 taps</p>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                    Tap 1 : choisir son club FIFA. Tap 2 : récupérer son Pass QR + sa Carte Joueur prête à partager.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 03. AFFICHE PROMOTIONNELLE */}
        {activeArtifact === 'affiche' && (
          <section aria-label="Concept 03 : Affiche promotionnelle" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex justify-center">
              <div
                className="relative w-full max-w-[400px] aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border flex flex-col justify-between p-7"
                style={{
                  backgroundColor: direction.palette.canvas,
                  borderColor: direction.palette.border,
                  color: isLight ? '#141518' : '#F4F6F9',
                }}
              >
                <img
                  src={direction.id === 'cage-rush' ? RESET_IMAGES.cageRush : RESET_IMAGES.posterArtwork}
                  alt="Artwork affiche promotionnelle Residence Cup"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      direction.id === 'cage-rush'
                        ? 'linear-gradient(to bottom, rgba(20,21,24,0.82) 0%, rgba(20,21,24,0.25) 45%, rgba(20,21,24,0.95) 100%)'
                        : direction.id === 'club-house-98'
                          ? 'linear-gradient(to bottom, rgba(12,35,27,0.88) 0%, rgba(12,35,27,0.22) 48%, rgba(12,35,27,0.96) 100%)'
                          : 'linear-gradient(to bottom, rgba(10,13,18,0.85) 0%, rgba(10,13,18,0.2) 45%, rgba(10,13,18,0.96) 100%)',
                  }}
                />

                {/* Top Poster Metadata */}
                <div className="relative z-10 flex items-center justify-between text-xs font-mono text-white/90">
                  <span>ÉDITION RÉSIDENCE · EA FC 25</span>
                  <span>ENTRÉE 0 €</span>
                </div>

                {/* Middle / Bottom Impact Typography */}
                <div className="relative z-10 space-y-5 text-white">
                  <div>
                    <p className="text-xs font-mono tracking-widest" style={{ color: direction.palette.accent }}>
                      VENDREDI 20H30 · SALON COMMUN
                    </p>
                    <h3 className={`text-6xl font-extrabold leading-[0.88] mt-2 ${direction.typography.displayClass}`}>
                      RESIDENCE
                      <br />
                      CUP
                    </h3>
                  </div>

                  <p className="text-sm text-white/85 leading-snug max-w-xs">
                    8 joueurs. Tirage en direct. Grand écran. 1 récompense secrète dévoilée après la finale.
                  </p>

                  <div className="flex items-end justify-between pt-4 border-t border-white/20">
                    <div className="space-y-0.5 text-xs font-mono text-white/80">
                      <p>SCANNE POUR CHOISIR TON CLUB</p>
                      <p className="text-white font-bold">PLACES LIMITÉES · 100 % GRATUIT</p>
                    </div>
                    <div className="p-1.5 bg-white rounded">
                      <MinimalQrSvg fg="#0A0D12" bg="#FFFFFF" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={`lg:col-span-7 rounded-2xl p-6 space-y-4 ${cardBg}`}>
              <p className={`text-xs font-mono ${mutedText}`}>Format A3 Hall d’entrée & 9:16 Instagram Story</p>
              <h3 className={`text-2xl font-bold ${direction.typography.displayClass}`}>
                Une affiche que les résidents remarquent dans l’ascenseur
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Contrairement à une affiche BDE surchargée de logos et de paragraphes, cette composition suit la hiérarchie d’une campagne EA Sports / Nike : un visuel photographique nocturne immédiatement identifiable comme du football, un titre monumental, le trio vital (Vendredi 20h30 · 0 € · Récompense secrète) et un QR code scannable à 2 mètres.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => showToast(`Affiche ${direction.codeName} prête pour export Satori 300 DPI`)}
                  className="px-4 py-2.5 text-xs font-bold rounded-lg"
                  style={primaryBtnStyle}
                >
                  Préparer export affiche A3 / Story
                </button>
              </div>
            </div>
          </section>
        )}

        {/* 04. INVITATION NUMÉRIQUE */}
        {activeArtifact === 'invitation' && (
          <section aria-label="Concept 04 : Invitation numérique" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 flex justify-center">
              <div
                className="w-full max-w-[440px] rounded-2xl overflow-hidden border shadow-xl"
                style={{
                  backgroundColor: direction.palette.surface,
                  borderColor: direction.palette.border,
                  color: direction.palette.textPrimary,
                }}
              >
                <div className="relative h-44">
                  <img
                    src={RESET_IMAGES.trailerFrame}
                    alt="Salon résidence soirée tournoi"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider" style={{ color: direction.palette.accent }}>
                        Convocation officielle
                      </p>
                      <h3 className={`text-2xl font-extrabold leading-tight ${direction.typography.displayClass}`}>
                        {activePlayer.pseudo}, tu es appelé.
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold">0 €</span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono pb-3 border-b" style={{ borderColor: direction.palette.border }}>
                    <span>{activePlayer.building} · Ch. {activePlayer.room}</span>
                    <span>Vendredi · 20h30</span>
                  </div>

                  <p className={`text-sm leading-relaxed ${mutedText}`}>
                    Le tournoi EA Sports FC de la résidence se joue sur grand écran dans le salon commun. Choisis ton équipe avant qu’un autre étage ne la verrouille. Une surprise attend le vainqueur.
                  </p>

                  <div className="flex items-center gap-3 p-3 rounded-xl border" style={{ borderColor: direction.palette.border }}>
                    <FootballJerseyCrest primary={kit.primary} secondary={kit.secondary} code={kit.code} size={46} />
                    <div className="min-w-0">
                      <p className="text-xs font-mono opacity-75">Ton club pré-sélectionné</p>
                      <p className="text-sm font-bold truncate">{activeClub.name}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="flex-1 py-3 text-xs font-bold rounded-lg"
                      style={primaryBtnStyle}
                    >
                      Copier l’invitation WhatsApp / DM
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectArtifact('billet')}
                      className={`px-4 py-3 text-xs font-semibold rounded-lg border ${
                        isLight ? 'border-black/20' : 'border-white/20'
                      }`}
                    >
                      Voir Pass
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className={`lg:col-span-6 rounded-2xl p-6 space-y-4 ${cardBg}`}>
              <p className={`text-xs font-mono ${mutedText}`}>Viralité entre voisins</p>
              <h3 className={`text-2xl font-bold ${direction.typography.displayClass}`}>
                Pensée comme une convocation en équipe nationale
              </h3>
              <p className={`text-sm leading-relaxed ${mutedText}`}>
                Au lieu d’un message texte banal « Salut on organise un tournoi vendredi », chaque participant reçoit une carte personnelle mentionnant son pseudo, son bâtiment et un bouton direct pour réserver son club. Le ton est complice, jamais administratif.
              </p>
            </div>
          </section>
        )}

        {/* 05. BILLET ÉLECTRONIQUE */}
        {activeArtifact === 'billet' && (
          <section aria-label="Concept 05 : Billet électronique" className="max-w-3xl mx-auto">
            <div
              className="rounded-2xl overflow-hidden border shadow-2xl grid grid-cols-1 md:grid-cols-12"
              style={{
                backgroundColor: isClubHouse ? '#F3EFE6' : direction.palette.surface,
                color: isClubHouse ? '#0C231B' : direction.palette.textPrimary,
                borderColor: direction.palette.border,
              }}
            >
              {/* Left Ticket Stub */}
              <div className="md:col-span-8 p-7 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-mono uppercase opacity-70">Pass Joueur · Accès Matchday</p>
                    <h3 className={`text-3xl font-extrabold mt-0.5 ${direction.typography.displayClass}`}>
                      RESIDENCE CUP · SOIRÉE FINALE
                    </h3>
                  </div>
                  <span
                    className="px-3 py-1 text-xs font-mono font-bold rounded"
                    style={primaryBtnStyle}
                  >
                    0 € · GRATUIT
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-current/15">
                  <div>
                    <p className="text-[11px] font-mono opacity-65">TITULAIRE</p>
                    <p className="text-base font-bold mt-0.5">{activePlayer.pseudo}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-mono opacity-65">RÉSIDENCE</p>
                    <p className="text-base font-bold mt-0.5">{activePlayer.building} · {activePlayer.room}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-mono opacity-65">CLUB VERROUILLÉ</p>
                    <p className="text-base font-bold mt-0.5">{activeClub.name}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-mono opacity-65">POULE</p>
                    <p className="text-base font-bold mt-0.5">Poule {activePlayer.poule}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-mono opacity-65">HORAIRE</p>
                    <p className="text-base font-bold mt-0.5 tabular-nums">Ven. 20:30</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-mono opacity-65">POSTE</p>
                    <p className="text-base font-bold mt-0.5">Salon · PS5 #1</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-mono opacity-75">
                  <span>N° BILLET : RC-{activePlayer.room}-{activeClub.countryCode}</span>
                  <span>STATUT : {activePlayer.present ? 'POINTÉ PRÉSENT' : 'ATTENTE CHECK-IN'}</span>
                </div>
              </div>

              {/* Right QR Stub */}
              <div
                className="md:col-span-4 p-7 flex flex-col items-center justify-center gap-4 border-t md:border-t-0 md:border-l border-dashed border-current/25"
                style={{
                  backgroundColor: isLight
                    ? '#141518'
                    : isClubHouse
                      ? '#0C231B'
                      : '#0A0D12',
                  color: '#F4F6F9',
                }}
              >
                <div className="p-3 bg-white rounded-xl">
                  <MinimalQrSvg fg="#0A0D12" bg="#FFFFFF" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-mono tracking-wider text-white/75">SCAN ARBITRE</p>
                  <p className="text-sm font-bold font-mono mt-0.5">RC-2025-{activePlayer.room}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 06. CARTE JOUEUR (PLAYER IDENTITY EXPERIENCE) */}
        {activeArtifact === 'carte-joueur' && (
          <section aria-label="Concept 06 : Carte joueur personnalisée" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: The Original Non-Proprietary Football Gaming Card */}
            <div className="lg:col-span-5 flex flex-col items-center gap-4">
              <div
                className={`relative w-[320px] rounded-2xl overflow-hidden border-2 p-6 shadow-2xl jersey-knit-pattern ${
                  isTunnel ? 'clip-angle-60' : ''
                }`}
                style={{
                  background:
                    cardVariant === 'souvenir'
                      ? 'linear-gradient(155deg, #2B2110 0%, #0F1218 52%, #1E160A 100%)'
                      : direction.id === 'cage-rush'
                        ? 'linear-gradient(155deg, #18191D 0%, #111215 62%, #2B1011 100%)'
                        : direction.id === 'club-house-98'
                          ? 'linear-gradient(155deg, #143A2C 0%, #0A2018 65%, #2B1A12 100%)'
                          : 'linear-gradient(155deg, #171E2B 0%, #0B0F16 62%, #231C0F 100%)',
                  borderColor: cardVariant === 'souvenir' ? '#E8B931' : direction.palette.accent,
                  color: '#F4F6F9',
                }}
              >
                {/* Top Card Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <p
                      className="text-[10px] font-mono uppercase tracking-widest"
                      style={{ color: cardVariant === 'souvenir' ? '#E8B931' : direction.palette.accent }}
                    >
                      {cardVariant === 'souvenir' ? 'Carte Souvenir · Édition 2025' : observed.evolutionTier}
                    </p>
                    <p className="text-4xl font-extrabold font-athletic leading-none mt-1 tabular-nums">
                      {observed.hasPlayed ? `${observed.points} PTS` : 'PRÊT'}
                    </p>
                    <p className="text-xs font-mono text-white/75 mt-1">
                      {activePlayer.pos} · {activeClub.countryCode}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-mono text-white/65">RÉSIDENCE</p>
                    <p className="text-xs font-bold">{activePlayer.building}</p>
                    <p className="text-xs font-mono text-white/75">Ch. {activePlayer.room}</p>
                  </div>
                </div>

                {/* Optional Portrait Slot — Zero Mandatory Photo */}
                <div className="my-5 flex flex-col items-center justify-center py-4 rounded-xl bg-white/[0.04] border border-white/10">
                  {portraitMode === 'maillot' && (
                    <FootballJerseyCrest primary={kit.primary} secondary={kit.secondary} code={kit.code} size={96} />
                  )}
                  {portraitMode === 'initiales' && (
                    <div
                      className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-extrabold font-athletic border-2"
                      style={{ borderColor: direction.palette.accent, backgroundColor: 'rgba(255,255,255,0.06)' }}
                    >
                      {activePlayer.shortName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  {portraitMode === 'silhouette' && (
                    <div className="w-24 h-24 rounded-full overflow-hidden border border-white/20 flex items-center justify-center bg-black/50">
                      <svg width="72" height="72" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                        <circle cx="40" cy="26" r="14" fill="rgba(255,255,255,0.22)" />
                        <path d="M16 70C18 52 28 46 40 46C52 46 62 52 64 70" fill="rgba(255,255,255,0.22)" />
                        <path d="M26 48L40 58L54 48" stroke={direction.palette.accent} strokeWidth="2.5" />
                      </svg>
                    </div>
                  )}
                  <p className="text-[11px] font-mono text-white/70 mt-2.5 text-center">
                    Portrait facultatif · Zéro photo exigée
                  </p>
                </div>

                {/* Identity Lockup */}
                <div className="text-center pb-4 border-b border-white/15 space-y-1">
                  <h3 className={`text-3xl font-extrabold leading-none ${direction.typography.displayClass}`}>
                    {activePlayer.pseudo}
                  </h3>
                  <p className="text-xs font-semibold text-white/90">{activeClub.name}</p>
                  <p className="text-[11px] font-mono text-white/70">
                    Style déclaré : {activePlayer.styleBadge}
                  </p>
                </div>

                {/* STRICTLY REAL OBSERVED STATS ONLY */}
                <div className="pt-4">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-white/65 mb-2.5 text-center">
                    Performances réellement observées en tournoi
                  </p>
                  <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
                    <div className="bg-white/5 rounded py-2">
                      <p className="text-base font-bold">{observed.matchesPlayed}</p>
                      <p className="text-[10px] text-white/65">MJ</p>
                    </div>
                    <div className="bg-white/5 rounded py-2">
                      <p className="text-base font-bold">{observed.wins}-{observed.draws}-{observed.losses}</p>
                      <p className="text-[10px] text-white/65">V-N-D</p>
                    </div>
                    <div className="bg-white/5 rounded py-2">
                      <p className="text-base font-bold">{observed.goalsFor}</p>
                      <p className="text-[10px] text-white/65">BUTS</p>
                    </div>
                    <div className="bg-white/5 rounded py-2">
                      <p className="text-base font-bold">
                        {observed.goalDiff > 0 ? `+${observed.goalDiff}` : observed.goalDiff}
                      </p>
                      <p className="text-[10px] text-white/65">DIFF</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Player Identity Controls & Ethical Transparency */}
            <div className={`lg:col-span-7 rounded-2xl p-6 space-y-5 ${cardBg}`}>
              <div>
                <p className={`text-xs font-mono ${mutedText}`}>Section 8 · Player Identity Experience</p>
                <h3 className={`text-2xl font-bold mt-0.5 ${direction.typography.displayClass}`}>
                  Protagoniste du tournoi — sans stats inventées ni photo obligatoire
                </h3>
              </div>

              {/* Interactive Controls */}
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold mb-2">Visuel de carte (portrait facultatif)</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'maillot', label: 'Maillot du club' },
                        { id: 'initiales', label: 'Monogramme initiales' },
                        { id: 'silhouette', label: 'Silhouette anonyme' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPortraitMode(opt.id)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                          portraitMode === opt.id
                            ? ''
                            : isLight
                              ? 'border-black/15 text-[#141518]'
                              : 'border-white/15 text-white/80'
                        }`}
                        style={portraitMode === opt.id ? primaryBtnStyle : undefined}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold mb-2">État visuel de la carte</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCardVariant('evolution')}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border ${
                        cardVariant === 'evolution' ? '' : isLight ? 'border-black/15' : 'border-white/15'
                      }`}
                      style={cardVariant === 'evolution' ? primaryBtnStyle : undefined}
                    >
                      Évolution en direct ({observed.evolutionTier})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardVariant('souvenir')}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border ${
                        cardVariant === 'souvenir' ? '' : isLight ? 'border-black/15' : 'border-white/15'
                      }`}
                      style={cardVariant === 'souvenir' ? primaryBtnStyle : undefined}
                    >
                      Carte Souvenir post-tournoi
                    </button>
                  </div>
                </div>
              </div>

              {/* Strict Distinction Table */}
              <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t" style={{ borderColor: direction.palette.border }}>
                <div className="p-3.5 rounded-xl border" style={{ borderColor: direction.palette.border }}>
                  <p className="text-xs font-bold">1. Attributs décoratifs</p>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                    Cadre visuel original, maillot SVG, évolution de bordure selon le palier atteint.
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border" style={{ borderColor: direction.palette.border }}>
                  <p className="text-xs font-bold">2. Préférences déclarées</p>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                    Pseudo gaming, bâtiment, club choisi, style de jeu (« {activePlayer.styleBadge} »).
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border" style={{ borderColor: direction.palette.border }}>
                  <p className="text-xs font-bold">3. Performances observées</p>
                  <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                    Uniquement MJ, V-N-D, Buts et Diff issus des matchs réellement joués. Zéro note inventée.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 07. CHOIX D'ÉQUIPE (INTERACTIVE GAME-STYLE TEAM SELECT) */}
        {activeArtifact === 'choix-equipe' && (
          <section
            aria-label="Concept 07 : Écran de choix d'équipe"
            className="rounded-2xl p-6 md:p-8 border space-y-6"
            style={{
              backgroundColor: direction.palette.canvas,
              borderColor: direction.palette.border,
              color: direction.palette.textPrimary,
            }}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono opacity-75">
                  ÉCRAN CONSOLE · SÉLECTION POUR {activePlayer.pseudo.toUpperCase()}
                </p>
                <h3 className={`text-3xl md:text-4xl font-extrabold mt-0.5 ${direction.typography.displayClass}`}>
                  CHOIX DE L’ÉQUIPE · MODE UNIQUE
                </h3>
              </div>
              <p className={`text-xs font-mono ${mutedText}`}>
                Clique sur un club disponible pour le réserver dans le moteur réel
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {state.clubs.map((club) => {
                const owner = state.players.find((p) => p.id === club.ownerId);
                const isMine = club.ownerId === activePlayer.id;
                const cKit = CLUB_KIT_COLORS[club.id] ?? { primary: '#334155', secondary: '#E8B931', code: 'CLB' };
                return (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => toggleClubReservation(club.id, activePlayer.id)}
                    className={`text-left p-5 rounded-xl border transition-transform hover:-translate-y-0.5 ${
                      isTunnel ? 'clip-angle-60' : ''
                    }`}
                    style={{
                      backgroundColor: isMine
                        ? direction.palette.accent
                        : direction.palette.surface,
                      color: isMine
                        ? direction.id === 'tunnel-90'
                          ? '#0A0D12'
                          : '#FFFFFF'
                        : direction.palette.textPrimary,
                      borderColor: isMine ? direction.palette.accent : direction.palette.border,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <FootballJerseyCrest primary={cKit.primary} secondary={cKit.secondary} code={cKit.code} size={52} />
                      <span className="text-xs font-mono font-bold opacity-85">{club.stars} ★</span>
                    </div>

                    <div className="mt-4">
                      <p className="text-lg font-extrabold leading-tight">{club.name}</p>
                      <p className="text-xs opacity-75 mt-0.5">{club.league}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-current/15 font-mono text-xs tabular-nums">
                      <div>
                        <span className="opacity-65 block text-[10px]">ATT</span>
                        <strong>{club.att}</strong>
                      </div>
                      <div>
                        <span className="opacity-65 block text-[10px]">MIL</span>
                        <strong>{club.mid}</strong>
                      </div>
                      <div>
                        <span className="opacity-65 block text-[10px]">DEF</span>
                        <strong>{club.def}</strong>
                      </div>
                    </div>

                    <p className="text-[11px] font-mono mt-3 opacity-85">
                      {isMine
                        ? 'Ton club verrouillé (cliquer pour libérer)'
                        : owner
                          ? `Pris par ${owner.shortName}`
                          : 'Libre — cliquer pour choisir'}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 08. ÉCRAN D'AFFRONTEMENT (VS FACE-OFF) */}
        {activeArtifact === 'affrontement' && (
          <section
            aria-label="Concept 08 : Écran d'affrontement"
            className="rounded-2xl overflow-hidden border"
            style={{
              backgroundColor: direction.palette.canvas,
              borderColor: direction.palette.border,
              color: direction.palette.textPrimary,
            }}
          >
            {/* Match Selector Strip */}
            <div
              className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b"
              style={{ borderColor: direction.palette.border, backgroundColor: direction.palette.surface }}
            >
              <p className="text-xs font-mono opacity-80">AFFRONTEMENT EN DIRECT DU TOURNOI</p>
              <div className="flex flex-wrap gap-2">
                {state.matches.slice(0, 4).map((m) => {
                  const h = state.players.find((p) => p.id === m.homePlayerId)?.shortName ?? 'J1';
                  const a = state.players.find((p) => p.id === m.awayPlayerId)?.shortName ?? 'J2';
                  const sel = m.id === selectedMatch.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMatchId(m.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-md border whitespace-nowrap"
                      style={
                        sel
                          ? primaryBtnStyle
                          : { borderColor: direction.palette.border }
                      }
                    >
                      {h} vs {a}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split VS Stage */}
            <div className="relative p-8 md:p-12 pitch-grid-pattern">
              <div className="text-center mb-8">
                <p className="text-xs font-mono tracking-widest opacity-75">
                  {selectedMatch.group.toUpperCase()} · COUP D’ENVOI {selectedMatch.scheduledTime} · {selectedMatch.status.toUpperCase()}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-11 gap-6 items-center">
                {/* Home Side */}
                <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
                  <FootballJerseyCrest primary={homeKit.primary} secondary={homeKit.secondary} code={homeKit.code} size={96} />
                  <div>
                    <p className="text-xs font-mono opacity-70">DOMICILE · {homePlayer.building}</p>
                    <h3 className={`text-4xl font-extrabold mt-0.5 ${direction.typography.displayClass}`}>
                      {homePlayer.pseudo}
                    </h3>
                    <p className="text-sm font-semibold opacity-85">{homeClub.name}</p>
                  </div>
                </div>

                {/* Center Score / VS */}
                <div className="md:col-span-3 flex flex-col items-center justify-center text-center space-y-2">
                  <span
                    className={`text-5xl md:text-6xl font-extrabold font-mono tabular-nums`}
                    style={{ color: direction.palette.accent }}
                  >
                    {selectedMatch.status === 'À venir' ? 'VS' : `${selectedMatch.scoreH} – ${selectedMatch.scoreA}`}
                  </span>
                  <p className={`text-xs font-mono ${mutedText}`}>{selectedMatch.h2h}</p>
                </div>

                {/* Away Side */}
                <div className="md:col-span-4 flex flex-col items-center text-center space-y-3">
                  <FootballJerseyCrest primary={awayKit.primary} secondary={awayKit.secondary} code={awayKit.code} size={96} />
                  <div>
                    <p className="text-xs font-mono opacity-70">EXTÉRIEUR · {awayPlayer.building}</p>
                    <h3 className={`text-4xl font-extrabold mt-0.5 ${direction.typography.displayClass}`}>
                      {awayPlayer.pseudo}
                    </h3>
                    <p className="text-sm font-semibold opacity-85">{awayClub.name}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 09. ÉCRAN DE TIRAGE EN DIRECT */}
        {activeArtifact === 'tirage' && (
          <section
            aria-label="Concept 09 : Écran de tirage"
            className="rounded-2xl p-6 md:p-8 border space-y-6"
            style={{
              backgroundColor: direction.palette.canvas,
              borderColor: direction.palette.border,
              color: direction.palette.textPrimary,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono opacity-75">CÉRÉMONIE EN DIRECT · {state.drawnCount} / 8 RÉVÉLÉS</p>
                <h3 className={`text-3xl md:text-4xl font-extrabold mt-0.5 ${direction.typography.displayClass}`}>
                  TIRAGE AU SORT DES POULES
                </h3>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={drawNextPlayer}
                  disabled={state.drawnCount >= 8}
                  className="px-5 py-3 text-xs font-bold rounded-lg disabled:opacity-40 whitespace-nowrap"
                  style={primaryBtnStyle}
                >
                  {state.drawnCount >= 8 ? 'Tirage complet' : 'Révéler le prochain joueur'}
                </button>
                <button
                  type="button"
                  onClick={resetDraw}
                  className={`px-4 py-3 text-xs font-semibold rounded-lg border whitespace-nowrap ${
                    isLight ? 'border-black/20' : 'border-white/20'
                  }`}
                >
                  Recommencer
                </button>
              </div>
            </div>

            {/* Anticipation Spotlight */}
            <div
              className="p-6 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-4"
              style={{ backgroundColor: direction.palette.surface, borderColor: direction.palette.border }}
            >
              <div>
                <p className="text-xs font-mono" style={{ color: direction.palette.accent }}>
                  {nextDrawPlayer ? 'PROCHAIN CHAPEAU EN ATTENTE' : 'LES DEUX POULES SONT VERROUILLÉES'}
                </p>
                <p className={`text-2xl font-extrabold mt-1 ${direction.typography.displayClass}`}>
                  {nextDrawPlayer
                    ? `Qui rejoint la Poule ${nextDrawPlayer.poule} ?`
                    : 'Tous les résidents connaissent leur groupe !'}
                </p>
              </div>
              <p className="text-xs font-mono opacity-75">
                {state.separationEnabled ? 'Séparation par étage activée' : 'Tirage intégral libre'}
              </p>
            </div>

            {/* Poule A & Poule B Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(['A', 'B'] as const).map((poule) => {
                const slots = drawnPlayers.filter((p) => p.poule === poule);
                return (
                  <div
                    key={poule}
                    className="rounded-xl p-5 border space-y-3"
                    style={{ backgroundColor: direction.palette.surface, borderColor: direction.palette.border }}
                  >
                    <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: direction.palette.border }}>
                      <h4 className={`text-2xl font-extrabold ${direction.typography.displayClass}`}>
                        POULE {poule}
                      </h4>
                      <span className="text-xs font-mono opacity-70 tabular-nums">{slots.length} / 4</span>
                    </div>
                    {[0, 1, 2, 3].map((slotIdx) => {
                      const pl = slots[slotIdx];
                      const cl = pl ? getPlayerClub(pl.id) : undefined;
                      return (
                        <div
                          key={slotIdx}
                          className="flex items-center justify-between px-4 py-3 rounded-lg border"
                          style={{ borderColor: direction.palette.border }}
                        >
                          {pl ? (
                            <>
                              <div>
                                <p className="text-sm font-bold">{pl.pseudo}</p>
                                <p className={`text-xs ${mutedText}`}>{pl.building} · Ch. {pl.room}</p>
                              </div>
                              <span className="text-xs font-mono font-bold" style={{ color: direction.palette.accent }}>
                                {cl?.shortName ?? 'Libre'}
                              </span>
                            </>
                          ) : (
                            <span className={`text-xs font-mono ${mutedText}`}>
                              Emplacement #{slotIdx + 1} — en attente de révélation
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 10. ÉCRAN DE CLASSEMENT */}
        {activeArtifact === 'classement' && (
          <section
            aria-label="Concept 10 : Écran de classement"
            className="rounded-2xl p-6 md:p-8 border space-y-6"
            style={{
              backgroundColor: direction.palette.canvas,
              borderColor: direction.palette.border,
              color: direction.palette.textPrimary,
            }}
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono opacity-75">PHASE DE POULES · TOP 2 QUALIFIÉ EN DEMI-FINALE</p>
                <h3 className={`text-3xl md:text-4xl font-extrabold mt-0.5 ${direction.typography.displayClass}`}>
                  CLASSEMENTS EN DIRECT
                </h3>
              </div>
              <span className="text-xs font-mono opacity-75">Chiffres tabulaires · Calcul temps réel</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(
                [
                  { label: 'Poule A', rows: standingsA },
                  { label: 'Poule B', rows: standingsB },
                ] as const
              ).map((group) => (
                <div
                  key={group.label}
                  className="rounded-xl overflow-hidden border"
                  style={{ backgroundColor: direction.palette.surface, borderColor: direction.palette.border }}
                >
                  <div className="px-5 py-3.5 border-b flex items-center justify-between" style={{ borderColor: direction.palette.border }}>
                    <h4 className={`text-2xl font-extrabold ${direction.typography.displayClass}`}>
                      {group.label}
                    </h4>
                    <span className="text-xs font-mono opacity-70">2 qualifiés</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className={`text-left text-xs font-mono border-b ${mutedText}`} style={{ borderColor: direction.palette.border }}>
                          <th className="py-2.5 px-4">#</th>
                          <th className="py-2.5 px-4">Joueur · Club</th>
                          <th className="py-2.5 px-3 text-right">MJ</th>
                          <th className="py-2.5 px-3 text-right">DIFF</th>
                          <th className="py-2.5 px-4 text-right">PTS</th>
                        </tr>
                      </thead>
                      <tbody className="font-mono tabular-nums">
                        {group.rows.map((row, idx) => (
                          <tr
                            key={row.player.id}
                            className="border-b last:border-b-0"
                            style={{ borderColor: direction.palette.border }}
                          >
                            <td className="py-3 px-4 font-bold" style={idx < 2 ? { color: direction.palette.accent } : undefined}>
                              {idx + 1}
                            </td>
                            <td className="py-3 px-4 font-sans">
                              <span className="font-bold">{row.player.pseudo}</span>
                              <span className={`text-xs ml-2 ${mutedText}`}>{row.club?.shortName ?? '—'}</span>
                            </td>
                            <td className="py-3 px-3 text-right">{row.mj}</td>
                            <td className="py-3 px-3 text-right">
                              {row.diff > 0 ? `+${row.diff}` : row.diff}
                            </td>
                            <td className="py-3 px-4 text-right font-bold">{row.pts}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 11. GRAND ÉCRAN TOURNOI (TV SALLE COMMUNE) */}
        {activeArtifact === 'grand-ecran' && (
          <section
            aria-label="Concept 11 : Grand écran pour le tournoi"
            className="rounded-2xl overflow-hidden border shadow-2xl"
            style={{
              backgroundColor: '#0A0D12',
              borderColor: direction.palette.border,
              color: '#F4F6F9',
            }}
          >
            {/* 16:9 Broadcast Stage */}
            <div className="p-6 md:p-10 space-y-8 pitch-grid-pattern">
              {/* Top Broadcast Bug */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
                <div className="flex items-center gap-4">
                  <span className={`text-2xl font-extrabold ${direction.typography.displayClass}`}>
                    RESIDENCE CUP · SALON COMMUN
                  </span>
                  <span className="text-xs font-mono text-white/65">
                    PHASE : {state.phase.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs font-mono text-white/80">
                  RÉCOMPENSE : VERROUILLÉE JUSQU’À LA FINALE
                </div>
              </div>

              {/* Center Live Scoreboard */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-4">
                <div className="md:col-span-4 text-center md:text-right space-y-1">
                  <p className="text-xs font-mono text-white/65">{homeClub.name}</p>
                  <p className={`text-4xl md:text-5xl font-extrabold ${direction.typography.displayClass}`}>
                    {homePlayer.pseudo}
                  </p>
                  <button
                    type="button"
                    onClick={() => adjustMatchScore(selectedMatch.id, 'H', 1)}
                    className="mt-2 px-3 py-1.5 text-xs font-mono rounded border border-white/20 hover:bg-white/10"
                  >
                    +1 but domicile
                  </button>
                </div>

                <div className="md:col-span-4 flex flex-col items-center">
                  <div
                    className={`px-8 py-5 rounded-xl font-mono text-5xl md:text-6xl font-extrabold tabular-nums tracking-tight ${
                      isTunnel ? 'clip-angle-60' : ''
                    }`}
                    style={{
                      backgroundColor: direction.palette.accent,
                      color: direction.id === 'tunnel-90' ? '#0A0D12' : '#FFFFFF',
                    }}
                  >
                    {selectedMatch.scoreH} – {selectedMatch.scoreA}
                  </div>
                  <p className="text-xs font-mono text-white/75 mt-3">
                    {selectedMatch.group} · {selectedMatch.status}
                  </p>
                </div>

                <div className="md:col-span-4 text-center md:text-left space-y-1">
                  <p className="text-xs font-mono text-white/65">{awayClub.name}</p>
                  <p className={`text-4xl md:text-5xl font-extrabold ${direction.typography.displayClass}`}>
                    {awayPlayer.pseudo}
                  </p>
                  <button
                    type="button"
                    onClick={() => adjustMatchScore(selectedMatch.id, 'A', 1)}
                    className="mt-2 px-3 py-1.5 text-xs font-mono rounded border border-white/20 hover:bg-white/10"
                  >
                    +1 but extérieur
                  </button>
                </div>
              </div>

              {/* Lower-Third Next Up Broadcast Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/15 text-xs font-mono">
                <div>
                  <span className="text-white/55 block">PROCHAIN MATCH</span>
                  <span className="text-white font-bold">21:45 · Demi-finale 1 · Poste PS5 #1</span>
                </div>
                <div>
                  <span className="text-white/55 block">LEADER POULE A</span>
                  <span className="text-white font-bold">{standingsA[0]?.player.pseudo} ({standingsA[0]?.pts} pts)</span>
                </div>
                <div>
                  <span className="text-white/55 block">LEADER POULE B</span>
                  <span className="text-white font-bold">{standingsB[0]?.player.pseudo} ({standingsB[0]?.pts} pts)</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 12. IMAGE REPRÉSENTATIVE DU TRAILER */}
        {activeArtifact === 'trailer' && (
          <section aria-label="Concept 12 : Image représentative du trailer" className="space-y-6">
            <div className="relative rounded-2xl overflow-hidden border border-white/15 aspect-[16/9] max-h-[540px] w-full bg-[#0A0D12]">
              <img
                src={trailerBeatIndex % 2 === 0 ? RESET_IMAGES.trailerFrame : direction.heroImage}
                alt="Image clé du trailer principal Residence Cup"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40" />

              {/* Anamorphic Cinema Letterbox Bars */}
              <div className="absolute top-0 inset-x-0 px-6 py-4 flex items-center justify-between text-xs font-mono text-white/80">
                <span>TRAILER PRINCIPAL · {direction.codeName}</span>
                <span className="tabular-nums">{trailerSpec.shots[trailerBeatIndex].time} · 16:9 / 9:16</span>
              </div>

              <div className="absolute bottom-0 inset-x-0 p-6 md:p-10 flex flex-col md:flex-row md:items-end justify-between gap-4 text-white">
                <div className="max-w-xl">
                  <p className="text-xs font-mono uppercase tracking-widest" style={{ color: direction.palette.accent }}>
                    Séquence {trailerBeatIndex + 1} / {trailerSpec.shots.length}
                  </p>
                  <h3 className={`text-3xl md:text-5xl font-extrabold mt-1 leading-none ${direction.typography.displayClass}`}>
                    {trailerSpec.shots[trailerBeatIndex].textOverlay}
                  </h3>
                  <p className="text-sm text-white/80 mt-2">
                    {trailerSpec.shots[trailerBeatIndex].visual}
                  </p>
                </div>

                <div className="flex gap-2 shrink-0">
                  {trailerSpec.shots.map((shot, idx) => (
                    <button
                      key={shot.time}
                      type="button"
                      onClick={() => setTrailerBeatIndex(idx)}
                      className="px-3 py-2 text-xs font-mono font-bold rounded-md border transition-colors"
                      style={
                        trailerBeatIndex === idx
                          ? primaryBtnStyle
                          : { borderColor: 'rgba(255,255,255,0.28)', color: '#FFFFFF', backgroundColor: 'rgba(0,0,0,0.45)' }
                      }
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={`rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 ${cardBg}`}>
              <div>
                <p className="text-sm font-bold">Rythme & Sound Design du trailer</p>
                <p className={`text-xs mt-1 ${mutedText}`}>{trailerSpec.soundDesign}</p>
              </div>
              <button
                type="button"
                onClick={onOpenEngine}
                className="px-4 py-2.5 text-xs font-bold rounded-lg whitespace-nowrap"
                style={primaryBtnStyle}
              >
                Tester dans le moteur existant
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Quick Direction DNA Summary Footer Strip */}
      <div className={`rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5 ${cardBg}`}>
        <div>
          <p className={`text-xs font-mono ${mutedText}`}>Filiation culturelle</p>
          <p className="text-sm font-semibold mt-1">{direction.culturalLineage}</p>
        </div>
        <div>
          <p className={`text-xs font-mono ${mutedText}`}>Typographie & Mouvement</p>
          <p className="text-sm mt-1">
            {direction.typography.display} · {direction.motionSignature}
          </p>
        </div>
        <div>
          <p className={`text-xs font-mono ${mutedText}`}>Discipline anti-cliché</p>
          <p className="text-sm mt-1">{direction.antiClicheNote}</p>
        </div>
      </div>
    </div>
  );
}
