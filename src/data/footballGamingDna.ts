export const IVRY_GAME_ASSETS = {
  kickoffArena: '/src/assets/images/ivry_kickoff_arena_1797156513501.jpg',
  tunnelWalkout: '/src/assets/images/ivry_tunnel_walkout_1797156513422.jpg',
  cardBackdrop: '/src/assets/images/ivry_card_backdrop_1797156514365.jpg',
  rivalryStage: '/src/assets/images/ivry_rivalry_stage_1797156515753.jpg',
  loungeNight: '/src/assets/images/ivry_lounge_night_1797156515778.jpg',
} as const;

export interface ArtReferenceItem {
  id: string;
  studio: string;
  project: string;
  url: string;
  takeaway: string;
  appliedInPrototype: string;
}

export const FOOTBALL_GAMING_REFERENCES: ArtReferenceItem[] = [
  {
    id: 'buck-fc24',
    studio: 'BUCK',
    project: 'EA Sports FC 24 Motion System',
    url: 'https://buck.co/work/ea-sports-fc-24',
    takeaway: '4 principes cinétiques (Trajectory, Formation, Momentum, Match Cuts) pilotés par un indicateur géométrique unique.',
    appliedInPrototype: 'Courbes nommées STRIKE / TRAJECTORY / MATCH_CUT + curseur tactique animé par layoutId.',
  },
  {
    id: 'gundar-rush',
    studio: 'Studio Gundar',
    project: 'FC 25 Rush Kinetic Identity',
    url: 'https://www.studiogundar.com/fc25-rush/',
    takeaway: 'Typographie inclinée construite à partir des déplacements 5v5, lames diagonales rapides et compte à rebours nerveux.',
    appliedInPrototype: 'Biseau signature 18° (clip-kickoff) + transition broadcast multi-lames entre Sélection et Face-à-Face.',
  },
  {
    id: 'gameuidb',
    studio: 'Game UI Database & Interface in Game',
    project: 'Menus Console & Focus Manette',
    url: 'https://www.gameuidatabase.com/',
    takeaway: 'État de focus instantané lisible à distance canapé, légendes boutons en bas d’écran, zéro hésitation sur l’élément actif.',
    appliedInPrototype: 'Navigation clavier complète (← → ↑ ↓ Entrée Échap), barre de commandes console et focus instantané <= 160ms.',
  },
  {
    id: 'jane-fifa',
    studio: 'Jane Jiyeon Kim',
    project: 'EA Sports FIFA Ultimate Team UX',
    url: 'https://janejiyeonkim.com/index.php/work-ea-fifa/',
    takeaway: 'Hiérarchie d’information claire sur les cartes joueurs et flux rapide sans surcharge visuelle inutile.',
    appliedInPrototype: 'Carte Identité Ivry-94 lisible d’un coup d’œil, portrait facultatif et stats réelles séparées du style déclaré.',
  },
  {
    id: 'mya-beyond',
    studio: 'Mohamed Mya & United in Football',
    project: 'Beyond Ratings & Culture Football',
    url: 'https://www.mohamedmya.com/work/ea-fc-beyond-ratings',
    takeaway: 'Ancrage culturel réel, photographie de nuit authentique et tension narrative avant chaque confrontation.',
    appliedInPrototype: 'Palette Cobalt Stade + Craie + Vermillon Ballon (sans cliché noir/vert) et ancrage Ivry-sur-Seine 94.',
  },
];

export interface ToolAuditItem {
  tool: string;
  license: string;
  cost: string;
  verdict: 'Adopté' | 'Référence / Futur' | 'Écarté (lourd)';
  reason: string;
}

export const ART_TOOL_AUDIT: ToolAuditItem[] = [
  {
    tool: 'Motion (motion/react v12)',
    license: 'MIT',
    cost: '0 €',
    verdict: 'Adopté',
    reason: 'Déjà installé, léger, physique de ressort, layoutId partagé, AnimatePresence et MotionConfig reducedMotion natif.',
  },
  {
    tool: 'Web Audio API Synth (maison)',
    license: 'Standard W3C',
    cost: '0 €',
    verdict: 'Adopté',
    reason: '0 Ko d’assets audio externes, zéro risque 404, feedback console instantané (ticks, thuds, pack reveal, match cut).',
  },
  {
    tool: 'Rive / OpenRive (rive.app/game-ui)',
    license: 'MIT (runtimes)',
    cost: '0 € (open-source)',
    verdict: 'Référence / Futur',
    reason: 'Pertinent si un designer exporte un fichier .riv dédié pour des badges animés complexes ; évité ici pour ne pas alourdir sans .riv compilé.',
  },
  {
    tool: 'OpenBone / Glass HUD Menu',
    license: 'MIT',
    cost: '0 €',
    verdict: 'Référence / Futur',
    reason: 'Principes de profondeur verre/HUD intégrés directement en CSS GPU compositeur sans dépendance tierce superflue.',
  },
  {
    tool: 'React Three Fiber / Vidéo locale lourde',
    license: 'MIT',
    cost: '0 €',
    verdict: 'Écarté (lourd)',
    reason: 'Préserve la fluidité 60 fps sur smartphone étudiant et MacBook Air M1 sans surconsommation GPU.',
  },
];

export const COHERENCE_TEST_HYPOTHESES = [
  'Sans le nom du tournoi, les lames 18°, le curseur tactique et la photo pelouse/manette évoquent-ils immédiatement un jeu de football ?',
  'Un simple bouton isolé appartient-il visuellement à la même famille que la carte joueur et le billet Pass ?',
  'La transition cinématographique sans texte fait-elle reconnaître l’énergie Coup d’Envoi Ivry-94 ?',
  'Le billet Pass QR (#IVRY94) et le site semblent-ils issus du même événement ?',
  'Sans les photographies principales, la grille tactique, le cobalt et le vermillon conservent-ils leur personnalité ?',
  'En 5 secondes, un étudiant d’Ivry comprend-il qu’il s’agit d’un tournoi FIFA / EA FC gratuit (0 €) entre résidents ?',
] as const;

export const CREATIVE_DNA_SPEC = {
  codename: 'COUP D’ENVOI · IVRY 94',
  subtitle: 'Direction Artistique Football Gaming — Cobalt Stade, Craie Architecturale & Vermillon Ballon',
  palette: [
    { name: 'Cobalt Stade', hex: '#0E1220', role: '60% Toile nocturne architecturale (jamais noir/vert générique)' },
    { name: 'Ardoise Tunnel', hex: '#161C30', role: '30% Surfaces structurelles & HUD tactique' },
    { name: 'Craie Pelouse', hex: '#F4F2EC', role: 'Typographie haute lisibilité, lignes terrain & billet officiel' },
    { name: 'Vermillon Ballon', hex: '#FF4D2A', role: '10% Signal d’action, curseur focus, validation & tension' },
    { name: 'Projecteur Glace', hex: '#C8E6FF', role: 'Reflet broadcast adverse & contraste de profondeur' },
  ],
  geometry: 'Biseau signature 18° (clip-kickoff), curseur tactique mobile (layoutId) et lignes de terrain gravées à 6% d’opacité.',
  typography: 'Barlow Condensed (Titres broadcast 800) + Plus Jakarta Sans (Interface) + JetBrains Mono (Scores & Pass tabular-nums).',
} as const;
