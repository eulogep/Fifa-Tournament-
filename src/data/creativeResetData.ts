import type { ValidationCriterionItem } from '../utils/creativeResetLogic';

export type ArtDirectionId = 'tunnel-90' | 'cage-rush' | 'club-house-98';

export type ArtifactId =
  | 'accueil-desktop'
  | 'accueil-mobile'
  | 'affiche'
  | 'invitation'
  | 'billet'
  | 'carte-joueur'
  | 'choix-equipe'
  | 'affrontement'
  | 'tirage'
  | 'classement'
  | 'grand-ecran'
  | 'trailer';

export const RESET_IMAGES = {
  tunnelHero: '/src/assets/images/reset_tunnel_hero_1797134759612.jpg',
  cageRush: '/src/assets/images/reset_cage_rush_1797134759647.jpg',
  clubhouseKit: '/src/assets/images/reset_clubhouse_kit_1797134761677.jpg',
  posterArtwork: '/src/assets/images/reset_poster_artwork_1797134760850.jpg',
  trailerFrame: '/src/assets/images/reset_trailer_frame_1797134761030.jpg',
  matchdayPitch: '/src/assets/images/hero_matchday_pitch_1797134184087.jpg',
  vaultChest: '/src/assets/images/vault_mystery_chest_1797134185252.jpg',
} as const;

export interface ArtDirectionSpec {
  id: ArtDirectionId;
  codeName: string;
  subtitle: string;
  tagline: string;
  culturalLineage: string;
  emotionalHook: string;
  antiClicheNote: string;
  palette: {
    canvas: string;
    surface: string;
    surfaceElevated: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    accentSecondary: string;
    border: string;
    isLight: boolean;
  };
  swatches: { name: string; hex: string; role: string }[];
  typography: {
    display: string;
    body: string;
    mono: string;
    displayClass: string;
  };
  motionSignature: string;
  soundSignature: string;
  heroImage: string;
  secondaryImage: string;
}

export const ART_DIRECTIONS: ArtDirectionSpec[] = [
  {
    id: 'tunnel-90',
    codeName: "TUNNEL 90'",
    subtitle: 'Nuit de Coupe · Broadcast EA Sports FC × Cinéma Stade',
    tagline: '21h00. Les projecteurs s’allument dans le salon commun.',
    culturalLineage: 'EA Sports FC (Uncommon / BUCK) · FC Pro (Further) · Esports World Cup (Territory Studio)',
    emotionalHook:
      'Transforme une soirée PS5 en résidence en véritable entrée de tunnel de Ligue des Champions, sans perdre la simplicité d’un tournoi gratuit entre voisins.',
    antiClicheNote:
      'Aucune lueur néon verte ou violette : basalte architectural, blanc craie de pelouse et or projecteur dosé à 10 %.',
    palette: {
      canvas: '#0A0D12',
      surface: '#121720',
      surfaceElevated: '#1A212E',
      textPrimary: '#F4F6F9',
      textSecondary: '#9AA6B8',
      accent: '#E8B931',
      accentSecondary: '#1E9E5A',
      border: 'rgba(244, 246, 249, 0.12)',
      isLight: false,
    },
    swatches: [
      { name: 'Basalte Tunnel', hex: '#0A0D12', role: '60 % Toile' },
      { name: 'Ardoise Tribune', hex: '#121720', role: '30 % Surface' },
      { name: 'Or Projecteur', hex: '#E8B931', role: '10 % Accent' },
      { name: 'Pelouse Nocturne', hex: '#1E9E5A', role: 'Ligne terrain' },
    ],
    typography: {
      display: 'Barlow Condensed Bold (angles 60°, flocage)',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono (scores tabulaires)',
      displayClass: 'font-athletic uppercase tracking-tight',
    },
    motionSignature: 'Coupes franches à 60° (Trajectory & Match Cuts inspirés BUCK), inertie courte 180 ms.',
    soundSignature: 'Coup de sifflet sec, grondement sourd de tunnel, clic mécanique de manette PS5.',
    heroImage: RESET_IMAGES.tunnelHero,
    secondaryImage: RESET_IMAGES.posterArtwork,
  },
  {
    id: 'cage-rush',
    codeName: 'CAGE RUSH',
    subtitle: 'Arène Urbaine · FC 25 Rush × Baller League × Kings League',
    tagline: 'Zéro frais, 8 joueurs, 1 manette qui tremble.',
    culturalLineage: 'EA FC 25 Rush (Studio Gundar) · Baller League (BDA Creative) · Kings League (Summa)',
    emotionalHook:
      'Une direction CLAIRE, physique et électrique comme un tournoi de city-stade affiché dans le hall. Donne envie de défier son voisin de palier en 3 secondes.',
    antiClicheNote:
      'Preuve que le football gaming n’a pas besoin d’un fond noir générique : béton clair, encre carbone, rouge équipementier et bleu manette.',
    palette: {
      canvas: '#EFECE6',
      surface: '#FFFFFF',
      surfaceElevated: '#141518',
      textPrimary: '#141518',
      textSecondary: '#525660',
      accent: '#D9231E',
      accentSecondary: '#0047FF',
      border: 'rgba(20, 21, 24, 0.14)',
      isLight: true,
    },
    swatches: [
      { name: 'Béton Gymnase', hex: '#EFECE6', role: '60 % Toile' },
      { name: 'Encre Carbone', hex: '#141518', role: '30 % Contraste' },
      { name: 'Rouge Arbitre', hex: '#D9231E', role: '10 % Accent' },
      { name: 'Bleu Manette', hex: '#0047FF', role: 'Secondaire' },
    ],
    typography: {
      display: 'Barlow Condensed ExtraBold (affiche matchday)',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono (panneau LED)',
      displayClass: 'font-athletic uppercase tracking-tight',
    },
    motionSignature: 'Claquements secs façon panneau LED de cage 5v5, transitions diagonales rapides.',
    soundSignature: 'Rebond de ballon sur béton, buzzer de fin de mi-temps, voix speaker de terrain.',
    heroImage: RESET_IMAGES.cageRush,
    secondaryImage: RESET_IMAGES.trailerFrame,
  },
  {
    id: 'club-house-98',
    codeName: 'CLUB HOUSE 98',
    subtitle: 'Culture Maillot × Cinéma Sportif · United in Football',
    tagline: 'Le maillot, le canapé, la coupe de la résidence.',
    culturalLineage: 'United in Football (Framer / Till Janek) · EA FC Icons · Culture Maillot & Blokecore',
    emotionalHook:
      'Chaleureux, iconique et ultra-partageable sur Instagram/TikTok. Parle à la culture foot contemporaine (maillots vintage, cartes souvenirs, soirées entre potes) sans jamais intimider.',
    antiClicheNote:
      'Fini le froid administratif : vert pelouse profond, crème maillot extérieur et orange ballon d’hiver sur trame jacquard.',
    palette: {
      canvas: '#0C231B',
      surface: '#133126',
      surfaceElevated: '#F3EFE6',
      textPrimary: '#F3EFE6',
      textSecondary: '#B2C6BC',
      accent: '#F05D23',
      accentSecondary: '#D4AF37',
      border: 'rgba(243, 239, 230, 0.16)',
      isLight: false,
    },
    swatches: [
      { name: 'Vert Pelouse', hex: '#0C231B', role: '60 % Toile' },
      { name: 'Crème Extérieur', hex: '#F3EFE6', role: '30 % Papier/Maillot' },
      { name: 'Ballon d’Hiver', hex: '#F05D23', role: '10 % Accent' },
      { name: 'Laiton Écusson', hex: '#D4AF37', role: 'Détail trophée' },
    ],
    typography: {
      display: 'Fraunces SemiBold + Barlow Condensed',
      body: 'Plus Jakarta Sans',
      mono: 'JetBrains Mono (billet thermique)',
      displayClass: 'font-editorial tracking-tight',
    },
    motionSignature: 'Glissements éditoriaux feutrés (220 ms), révélation façon ticket perforé et flocage.',
    soundSignature: 'Bruit d’ambiance salon/tribune chaleureux, déclic appareil argentique, célébration collective.',
    heroImage: RESET_IMAGES.clubhouseKit,
    secondaryImage: RESET_IMAGES.matchdayPitch,
  },
];

export const ARTIFACT_LIST: { id: ArtifactId; num: string; label: string; category: 'Acquisition' | 'Identité' | 'Tournoi' | 'Show' }[] = [
  { id: 'accueil-desktop', num: '01', label: 'Accueil Desktop', category: 'Acquisition' },
  { id: 'accueil-mobile', num: '02', label: 'Accueil Mobile', category: 'Acquisition' },
  { id: 'affiche', num: '03', label: 'Affiche Promo', category: 'Acquisition' },
  { id: 'invitation', num: '04', label: 'Invitation DM', category: 'Acquisition' },
  { id: 'billet', num: '05', label: 'Billet Pass QR', category: 'Identité' },
  { id: 'carte-joueur', num: '06', label: 'Carte Joueur', category: 'Identité' },
  { id: 'choix-equipe', num: '07', label: 'Choix d’Équipe', category: 'Tournoi' },
  { id: 'affrontement', num: '08', label: 'Écran VS', category: 'Tournoi' },
  { id: 'tirage', num: '09', label: 'Tirage Direct', category: 'Tournoi' },
  { id: 'classement', num: '10', label: 'Classement', category: 'Tournoi' },
  { id: 'grand-ecran', num: '11', label: 'Grand Écran TV', category: 'Show' },
  { id: 'trailer', num: '12', label: 'Visuel Trailer', category: 'Show' },
];

export interface ArtisticReference {
  id: string;
  studio: string;
  project: string;
  url: string;
  category: 'Jeu & Motion' | 'Ligues Nouvelles' | 'Esport & Broadcast' | 'Culture & Digital';
  summary: string;
  composition: string;
  hierarchy: string;
  typography: string;
  photography: string;
  lightingAndTextures: string;
  motionAndSound: string;
  playerAndScorePresentation: string;
  emotionalPull: string;
  appliedPrinciple: string;
}

export const ARTISTIC_REFERENCES: ArtisticReference[] = [
  {
    id: 'ea-buck-uncommon',
    studio: 'EA Sports · Uncommon · BUCK',
    project: 'EA Sports FC 24 / 25 / 26 Visual Identity',
    url: 'https://buck.co/work/ea-sports-fc-24',
    category: 'Jeu & Motion',
    summary: 'Système d’identité complet bâti autour d’une seule forme culte du jeu vidéo : le triangle curseur au-dessus du joueur.',
    composition: 'Grille triangulaire à 60° qui structure aussi bien les menus, les bandeaux broadcast que les découpes photo.',
    hierarchy: 'Un seul point focal dominant par vue : l’athlète ou le duel, encadré par une typographie dense et des micro-repères tactiques.',
    typography: 'Deux fontes sur mesure (F37 Foundry) inspirées par Johan Cruyff (angles 60°, ink traps) et Marta (contraste expressif).',
    photography: 'Portraits détourés ultra-contrastés, profondeur de champ courte, pelouse humide de nuit et lumière directionnelle.',
    lightingAndTextures: 'Noirs profonds non plats, faisceaux de projecteurs, grain subtil et surfaces mates façon équipement technique.',
    motionAndSound: '4 principes BUCK : Trajectory, Formation, Momentum, Match Cuts — coupes tendues calées sur le rythme du ballon.',
    playerAndScorePresentation: 'Le joueur est un héros en buste ; le score occupe un bloc compact à chiffres tabulaires lisibles à 4 mètres.',
    emotionalPull: 'Sentiment immédiat de "match night" et d’appartenance au club dès la première seconde.',
    appliedPrinciple: 'Utilisé dans TUNNEL 90’ via nos découpes à 60°, nos chiffres tabulaires et nos transitions courtes de 180 ms — sans copier aucun logo ni asset EA.',
  },
  {
    id: 'studio-gundar-rush',
    studio: 'Studio Gundar',
    project: 'EA Sports FC 25 — Mode Rush 5v5',
    url: 'https://www.studiogundar.com/',
    category: 'Jeu & Motion',
    summary: 'Habillage hyper-dynamique du mode 5v5 urbain d’EA FC 25 : street-football, compte à rebours nerveux et énergie arcade.',
    composition: 'Cadrages diagonaux nerveux, projection des marquages au sol, juxtaposition photo brute + blocs typographiques massifs.',
    hierarchy: 'Information immédiate pour jouer vite : statut du match, adversaire, chrono et CTA sans menu administratif.',
    typography: 'Condensée lourde, raccourcie en mots chocs, accompagnée d’étiquettes tactiques ultra-courtes.',
    photography: 'Angles bas dans des cages indoor, lumière zénithale dramatique et sueur/mouvement captés sur le vif.',
    lightingAndTextures: 'Béton brut, grillages métalliques, craie de terrain, projections lumineuses nettes sur surfaces mates.',
    motionAndSound: 'Sifflets rapides, compte à rebours sonore, transitions "whip-pan" calées sur les percussions.',
    playerAndScorePresentation: 'Cartes escouade nerveuses et scores façon panneau LED de terrain urbain.',
    emotionalPull: 'Excitation immédiate du match rapide entre amis : on veut prendre la manette tout de suite.',
    appliedPrinciple: 'Base culturelle de notre direction CAGE RUSH : fond béton clair, contraste carbone et énergie de terrain urbain.',
  },
  {
    id: 'summa-kings-league',
    studio: 'Summa Branding',
    project: 'Kings League Identity',
    url: 'https://en.summa.es/work/kings-league/',
    category: 'Ligues Nouvelles',
    summary: 'Pont magistral entre football traditionnel, Twitch/streaming et dramaturgie gaming pour la génération Z.',
    composition: 'Mise en scène frontale des présidents/joueurs, cartes secrètes et format spectacle pensé pour les clips verticaux 9:16.',
    hierarchy: 'Narration événementielle claire : l’enjeu (le trône / la surprise), l’affiche du duel, puis la règle du jeu.',
    typography: 'Titres monumentaux à fort impact vertical, lisibles en miniature TikTok ou Instagram Reels.',
    photography: 'Éclairage studio contrasté, postures assumées, mise en scène de rivalités amicales.',
    lightingAndTextures: 'Or métallisé mat, surfaces sombres texturées et effets de cartes à collectionner.',
    motionAndSound: 'Révélations théâtrales (cartes mystères, tirages en direct) avec montée sonore avant le dévoilement.',
    playerAndScorePresentation: 'Les amateurs deviennent des personnages reconnaissables grâce à un pseudo, un blason et un style.',
    emotionalPull: 'Envie de partager son affrontement et de chambrer ses potes avant même le coup d’envoi.',
    appliedPrinciple: 'Inspire notre mécanique de Coffre Mystère (récompense secrète) et nos écrans Tirage / VS partageables.',
  },
  {
    id: 'bda-baller-league',
    studio: 'BDA Creative',
    project: 'Baller League Broadcast & Showpackage',
    url: 'https://www.bdacreative.com/project/ballerleague',
    category: 'Ligues Nouvelles',
    summary: 'Habillage TV et identité indoor 6v6 mêlant culture sneakers, streetwear et précision broadcast allemande.',
    composition: 'Bandes graphiques franches, split-screens nets et écrans géants intégrés à la scénographie de la salle.',
    hierarchy: 'Scorebug ultra-lisible en coin supérieur, bandeaux d’annonce en bas d’écran, zéro bruit visuel.',
    typography: 'Grotesque et condensée très contrastée, espacement calibré pour projection sur grand écran.',
    photography: 'Photos d’action brutes au flash ou sous projecteurs de salle, coupes serrées sur les réactions.',
    lightingAndTextures: 'Contrastes mats (asphalte, craie, couleurs primaires franches) sans excès de glow.',
    motionAndSound: 'Transitions sèches au rythme hip-hop/club, jingles courts de 1,5 seconde entre chaque match.',
    playerAndScorePresentation: 'Face-à-face symétrique à fort contraste avec statut "En cours" et "À suivre".',
    emotionalPull: 'L’impression d’assister à une ligue culte de quartier filmée comme un show pro.',
    appliedPrinciple: 'Directement traduit dans notre Grand Écran TV Salle Commune (lisible à 5 mètres sans surcharge).',
  },
  {
    id: 'studio-frazer-further-fcpro',
    studio: 'Studio Frazer · Further',
    project: 'EA Sports FC Pro & PROverse',
    url: 'https://www.studiofrazer.com/',
    category: 'Esport & Broadcast',
    summary: 'Extension esportive d’EA Sports FC centrée sur la mise en valeur héroïque des joueurs manette en main.',
    composition: 'Mises en page asymétriques plaçant le joueur et son club côte à côte avec ses résultats réels de tournoi.',
    hierarchy: 'Statut de la compétition -> Match clé -> Tableau de qualification -> Profil joueur.',
    typography: 'Affichage athlétique serré combiné à des données de match en monospace parfaitement alignées.',
    photography: 'Portraits de joueurs en contre-jour ou rim-light donnant du charisme même sans shooting pro.',
    lightingAndTextures: 'Grilles de profondeur architecturales, reflets métalliques discrets, zéro surcharge particulaire.',
    motionAndSound: 'Animations de tableau de classement fluides et stingers courts de validation de score.',
    playerAndScorePresentation: 'Séparation stricte entre l’identité du joueur, son club sélectionné et son bilan réel de matchs.',
    emotionalPull: 'Crédibilité compétitive tout en gardant un parcours d’inscription accessible.',
    appliedPrinciple: 'Guide notre séparation rigoureuse entre préférences déclarées et performances réellement observées sur la Carte Joueur.',
  },
  {
    id: 'territory-ewc',
    studio: 'Territory Studio',
    project: 'Esports World Cup & Broadcast Systems',
    url: 'https://territorystudio.com/',
    category: 'Esport & Broadcast',
    summary: 'Référence mondiale du design d’interface cinématographique et des habillages de tournois sur écran géant.',
    composition: 'Cadrages larges respirants, architecture de l’information en couches claires, aucune boîte imbriquée inutile.',
    hierarchy: 'Lecture instantanée en 3 niveaux : titre de phase, duel en cours, contexte tournoi.',
    typography: 'Chiffres massifs calibrés pour TV 4K et micro-étiquettes sobres pour les métadonnées.',
    photography: 'Atmosphère de stade/arène baignée de brume légère et rayons directionnels contrôlés.',
    lightingAndTextures: 'Métal brossé, verre fumé discret, lumière dorée/blanche chaude plutôt que néon froid.',
    motionAndSound: 'Sound design cinématographique (sub-bass maîtrisé, impacts secs) qui valorise la finale.',
    playerAndScorePresentation: 'Arbre final et tirage présentés comme une cérémonie attendue.',
    emotionalPull: 'Élève la finale de la résidence au rang d’événement mémorable de l’année.',
    appliedPrinciple: 'Appliqué dans nos écrans Grand Écran TV, Tirage Direct et Visuel Trailer.',
  },
  {
    id: 'united-in-football',
    studio: 'Till Janek (Framer Gallery / Awwwards)',
    project: 'United in Football',
    url: 'https://www.framer.com/community/gallery/united-in-football/',
    category: 'Culture & Digital',
    summary: 'Expérience éditoriale interactive célébrant la culture football mondiale avec un sens rare du rythme et de la matière.',
    composition: 'Mélange audacieux d’éditorial magazine, de grands aplats photo et de typographie expressive.',
    hierarchy: 'Storytelling fluide : accroche émotionnelle -> culture du jeu -> participation immédiate.',
    typography: 'Mariage d’une serif éditoriale chaleureuse et d’une sans-serif sportive nette.',
    photography: 'Photographie documentaire 35mm, maillots textiles, détails tactiles et lumière naturelle.',
    lightingAndTextures: 'Papier mat, grain argentique, palettes profondes vert forêt / crème / orange.',
    motionAndSound: 'Micro-mouvements fluides au scroll et transitions souples sans lourdeur mobile.',
    playerAndScorePresentation: 'Fiches souvenirs désirables qu’on a envie d’enregistrer ou de poster en story.',
    emotionalPull: 'Fierté culturelle et convivialité : le foot comme lien social entre étudiants.',
    appliedPrinciple: 'A directement inspiré notre 3e direction CLUB HOUSE 98 (zéro froideur, forte désirabilité sociale).',
  },
  {
    id: 'kahf-main-bersih',
    studio: 'Campagne Behance · Culture Sport Jeune',
    project: 'KAHF Main Bersih 2025',
    url: 'https://www.behance.net/gallery/235423739/KAHF-MAIN-BERSIH-2025',
    category: 'Culture & Digital',
    summary: 'Exemple de campagne sportive contemporaine destinée aux jeunes adultes mêlant humour, codes vestiaires et visuels affichables.',
    composition: 'Affiches modulaires déclinables du format 3:4 hall d’entrée au 9:16 Instagram Story.',
    hierarchy: 'Un slogan court compréhensible en 2 secondes + date/lieu/gratuité lisible au premier regard.',
    typography: 'Titres gras serrés, contraste élevé, zéro jargon institutionnel.',
    photography: 'Mises en scène authentiques d’étudiants et de vestiaires réels plutôt que des banques d’images figées.',
    lightingAndTextures: 'Couleurs franches assumées, aplats propres, lisibilité parfaite sur téléphone.',
    motionAndSound: 'Montage nerveux 15 secondes pensé pour le partage WhatsApp / Insta.',
    playerAndScorePresentation: 'Mise en avant de l’esprit fair-play et du collectif plutôt que de l’élitisme.',
    emotionalPull: 'Accessibilité immédiate : tout le monde se sent légitime pour s’inscrire.',
    appliedPrinciple: 'Garantit que nos 3 directions restent gratuites (0 €), accueillantes et compréhensibles en moins de 5 secondes.',
  },
];

export interface RepoAuditItem {
  repo: string;
  url: string;
  availability: 'Public vérifié' | 'Introuvable / privé';
  licenseAndRights: string;
  dependencies: string;
  verdict: 'À retenir' | 'Inspiration seule' | 'Non retenu';
  takeaway: string;
}

export const GITHUB_REPO_AUDITS: RepoAuditItem[] = [
  {
    repo: 'nluna15/soccer-pitch-playground',
    url: 'https://github.com/nluna15/soccer-pitch-playground',
    availability: 'Public vérifié',
    licenseAndRights: 'Open-source public (vérifier fichier LICENSE avant import npm ; aucun asset protégé FIFA/EA requis)',
    dependencies: 'React · composants tactiques SVG/CSS modernes',
    verdict: 'À retenir',
    takeaway: 'Excellente base d’architecture pour afficher des formations interactives et animations de terrain fluides sur mobile.',
  },
  {
    repo: 'Lestoven/react-squad-builder',
    url: 'https://github.com/Lestoven/react-squad-builder',
    availability: 'Public vérifié',
    licenseAndRights: 'Open-source public (attention : ne pas réutiliser de blasons de clubs sous copyright sans droits)',
    dependencies: 'React · gestion composition titulaire & banc',
    verdict: 'Inspiration seule',
    takeaway: 'Utile pour la logique de placement des joueurs, mais visuellement trop classique pour notre refonte artistique.',
  },
  {
    repo: 'La-Reta/la-reta',
    url: 'https://github.com/La-Reta/la-reta',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non vérifiable publiquement (dépôt absent de l’index public GitHub)',
    dependencies: 'Inconnues',
    verdict: 'Non retenu',
    takeaway: 'Ne pas bloquer la refonte dessus ; notre moteur métier existant couvre déjà l’inscription, les poules et le classement.',
  },
  {
    repo: 'subham-behera/Card-Maker',
    url: 'https://github.com/subham-behera/Card-Maker',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Compte GitHub existant mais dépôt exact non indexé publiquement',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Remplacé par notre propre générateur de Carte Joueur 100 % original (sans assets FUT protégés).',
  },
  {
    repo: 'Alizadekh/Fut-Card-Generator',
    url: 'https://github.com/Alizadekh/Fut-Card-Generator',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non indexé publiquement — risque élevé de templates FUT sous droits EA Sports',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Les générateurs FUT communautaires embarquent souvent des PNG propriétaires EA. Notre composant SVG/CSS original élimine tout risque juridique.',
  },
  {
    repo: 'matthewgardner/fut-card-creator',
    url: 'https://github.com/matthewgardner/fut-card-creator',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non indexé publiquement — mêmes réserves sur les cadres FUT officiels',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Nous reprenons uniquement la grammaire (note/statut, poste, blason, portrait optionnel) avec notre propre design.',
  },
  {
    repo: 'Optimus-Prime04/fifa-card-generator',
    url: 'https://github.com/Optimus-Prime04/fifa-card-generator',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non indexé publiquement',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Supplanté par nos 3 thèmes de cartes joueurs natifs, réactifs et connectés aux vraies stats observées du moteur.',
  },
  {
    repo: 'SalvadorM/react-futbol',
    url: 'https://github.com/SalvadorM/react-futbol',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non indexé publiquement sous ce chemin',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Non nécessaire grâce à nos composants React + Tailwind v4 légers et performants sur mobile.',
  },
  {
    repo: 'Andy1871/Team-Selector',
    url: 'https://github.com/Andy1871/Team-Selector',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non indexé publiquement sous ce chemin',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Notre sélecteur d’équipe FIFA existant gère déjà l’unicité, le tirage hasard et le verrouillage organisateur.',
  },
  {
    repo: 'evjester/tactical-board',
    url: 'https://github.com/evjester/tactical-board',
    availability: 'Introuvable / privé',
    licenseAndRights: 'Non indexé publiquement sous ce chemin',
    dependencies: 'Non confirmées',
    verdict: 'Non retenu',
    takeaway: 'Remplaçable par un composant SVG tactique léger (< 4 Ko) si besoin de compositions avancées en phase finale.',
  },
];

export const TOOLBOX_HIGH_IMPACT = [
  {
    name: 'GSAP / Motion (Framer Motion)',
    role: 'Chorégraphie & Micro-interactions',
    impact: 'Animations 60 fps uniquement sur transform/opacity pour l’ouverture du tirage, les transitions d’écrans et l’apparition des cartes joueurs.',
    status: 'Prêt pour phase code',
  },
  {
    name: 'Satori (@vercel/og)',
    role: 'Export PNG haute définition',
    impact: 'Génération serveur/client ultra-rapide des affiches 3:4, billets QR, cartes joueurs souvenirs et écrans VS prêts à poster sur Instagram/WhatsApp.',
    status: 'Recommandé pour export partage',
  },
  {
    name: 'Motion Canvas / Remotion (Cloud)',
    role: 'Habillage vidéo & Stingers',
    impact: 'Production programmatique des teasers, annonces de groupes et scores animés à partir du JSON réel du tournoi — sans rendu lourd sur MacBook M1.',
    status: 'Workflow cloud léger',
  },
  {
    name: 'Gemini Image / Google Flow / Veo',
    role: 'Photographie clé & Séquences cinéma',
    impact: 'Création de visuels de stade, portraits silhouettés et plans vidéo 5–8 s assemblés en trailer sans dépendre de banques d’images génériques.',
    status: 'Actif (visuels clés générés)',
  },
  {
    name: 'Web Audio API (Synthèse légère)',
    role: 'Design sonore interactif',
    impact: 'Sons subtils et désactivables (clic manette, sifflet d’arbitre, révélation tirage) sur l’écran TV salle commune, zéro fichier audio lourd.',
    status: 'Prêt pour écran TV',
  },
];

export interface AudiovisualDeliverable {
  id: string;
  title: string;
  duration: string;
  ratio: string;
  channel: string;
  objective: string;
  pacing: string;
  soundDesign: string;
  transitions: string;
  shots: { time: string; visual: string; textOverlay: string }[];
  externalToolPrompt: string;
}

export const AUDIOVISUAL_CAMPAIGN: AudiovisualDeliverable[] = [
  {
    id: 'trailer-principal',
    title: '01. Trailer Principal',
    duration: '45 s',
    ratio: '16:9 & 9:16',
    channel: 'Écran TV Hall · Instagram Reels · Groupe WhatsApp Résidence',
    objective: 'Faire basculer la perception en 5 secondes : ce n’est pas une réunion de résidence, c’est la nuit FIFA de l’année (et c’est 0 €).',
    pacing: '0–10s tension calme (tunnel + manette), 10–30s montage nerveux calé au BPM (128 BPM), 30–40s climax finale + coffre mystère, 40–45s carton inscription.',
    soundDesign: 'Ambiance stade lointaine filtrée -> clic net bouton PS5 -> montée percussive + basse sèche -> coup de sifflet sec avant le titre.',
    transitions: 'Match cuts à 60° (lignes du terrain -> lignes de l’interface), coupes sèches sur temps fort, zéro fondu mou.',
    shots: [
      { time: '00–06 s', visual: 'Plan lent dans un tunnel de stade sombre sous la pluie ; une manette mate repose au premier plan.', textOverlay: 'CE VENDREDI · 20H30' },
      { time: '06–14 s', visual: 'Cut sec sur un salon étudiant éclairé par un grand écran de match ; un joueur se penche en avant.', textOverlay: '8 RÉSIDENTS · 2 POULES' },
      { time: '14–26 s', visual: 'Série de cuts rapides (0,8 s) : choix d’équipe, tirage de boule/carte, buts célébrés entre amis.', textOverlay: 'TA CARTE · TON CLUB · TON PALIER' },
      { time: '26–36 s', visual: 'Plan serré sur un coffre scellé sous projecteur doré (sans jamais révéler le lot).', textOverlay: '1 RÉCOMPENSE SECRÈTE' },
      { time: '36–45 s', visual: 'Carton final typographique ultra-net + QR code d’inscription.', textOverlay: 'RESIDENCE CUP · 0 € · SALON COMMUN' },
    ],
    externalToolPrompt: 'Google Flow / Veo 3 (16:9, 8s clip): Anamorphic 35mm cinema shot moving slowly from a dark architectural concrete stadium tunnel toward a rain-misted football pitch under warm golden floodlights, subtle matte black game controller resting on a steel bench in foreground, crisp documentary film grain, dramatic natural lighting, no text.',
  },
  {
    id: 'teaser-15s',
    title: '02. Teaser Flash',
    duration: '15 s',
    ratio: '9:16 Vertical',
    channel: 'Instagram Story · TikTok · WhatsApp Statut',
    objective: 'Arrêter le scroll immédiatement et déclencher le clic ou la réponse dans le groupe de la résidence.',
    pacing: 'Ultra-rapide : 5 plans de 2,5 s + 2,5 s carton final.',
    soundDesign: 'Bruit d’allumage console -> beat sec minimal -> sifflet final.',
    transitions: 'Whip-cut horizontal inspiré FC 25 Rush.',
    shots: [
      { time: '00–03 s', visual: 'Gros plan doigts sur joysticks + reflet vert pelouse dans les yeux.', textOverlay: 'TU PENSES ÊTRE LE MEILLEUR DU BÂTIMENT ?' },
      { time: '03–08 s', visual: 'Flash de 3 cartes joueurs qui s’assemblent à 60°.', textOverlay: 'PROUVE-LE SUR GRAND ÉCRAN.' },
      { time: '08–12 s', visual: 'Amis qui explosent de joie sur un but à la 89e minute.', textOverlay: '0 € · 8 PLACES · RÉCOMPENSE SECRÈTE' },
      { time: '12–15 s', visual: 'Lien / QR d’inscription immédiate.', textOverlay: 'RÉSERVE TON CLUB MAINTENANT' },
    ],
    externalToolPrompt: 'Google Flow / Veo 3 (9:16, 6s clip): Dynamic handheld close-up in a cozy dim student lounge, hands gripping a matte wireless game controller as bright stadium floodlight reflections sweep across the player from a giant wall projection screen, authentic documentary sports look, shallow depth of field, no text.',
  },
  {
    id: 'invitation-perso',
    title: '03. Invitation Personnalisée',
    duration: '12 s',
    ratio: '9:16 Vertical',
    channel: 'Message privé WhatsApp / Instagram DM',
    objective: 'Donner à chaque résident l’impression d’être convoqué officiellement en sélection.',
    pacing: 'Ouverture façon convocation officielle (4 s) -> carte joueur vide prête à remplir (5 s) -> CTA 1 tap (3 s).',
    soundDesign: 'Son de notification métallique sobre + souffle de stade.',
    transitions: 'Dépliage vertical façon billet thermique.',
    shots: [
      { time: '00–04 s', visual: 'Ouverture d’une enveloppe / passe électronique sombre marquée "CONVOCATION".', textOverlay: 'CONVOCATION OFFICIELLE · BÂTIMENT B' },
      { time: '04–09 s', visual: 'Aperçu de la carte joueur personnalisable avec pseudo + club à choisir.', textOverlay: 'CHOISIS TON CLUB AVANT QU’IL SOIT PRIS' },
      { time: '09–12 s', visual: 'Carton date, heure et mention 100 % gratuit.', textOverlay: 'VENDREDI 20H30 · 0 € · SALON COMMUN' },
    ],
    externalToolPrompt: 'Motion Canvas / HTML-to-Video template (no GPU needed): Animate the personalized Residence Cup digital invite card from JSON ({pseudo, room, building}) with 60-degree clip reveal and tabular kickoff countdown.',
  },
  {
    id: 'presentation-joueurs',
    title: '04. Présentation des Joueurs',
    duration: '20 s',
    ratio: '16:9 & 9:16',
    channel: 'Écran TV avant le coup d’envoi · Story J-1',
    objective: 'Mettre en valeur les 8 participants comme les vrais protagonistes de la soirée (sans photo obligatoire).',
    pacing: '2,2 s par joueur en rafale rythmée, avec silhouette maillot ou photo optionnelle.',
    soundDesign: 'Voix speaker / basse rythmique régulière + claquement sur chaque carte.',
    transitions: 'Glissement latéral rapide (Formation).',
    shots: [
      { time: '00–03 s', visual: 'Titre plein écran : "LES 8 TITULAIRES".', textOverlay: 'LES 8 TITULAIRES · ÉDITION RÉSIDENCE' },
      { time: '03–17 s', visual: 'Défilement des 8 cartes (Pseudo, Chambre, Club FIFA, Style déclaré).', textOverlay: 'ALEX_204 (REAL) · LUCAS_112 (CITY)...' },
      { time: '17–20 s', visual: 'Grille complète des 8 écussons prêts au tirage.', textOverlay: 'QUI PREND LA COURONNE ?' },
    ],
    externalToolPrompt: 'Render programmatically via Satori + Motion Canvas from live TournamentState.players array — 0 € cloud cost, zero M1 heavy load.',
  },
  {
    id: 'presentation-groupes',
    title: '05. Présentation des Groupes',
    duration: '18 s',
    ratio: '16:9 TV',
    channel: 'Écran TV Salle Commune juste après le tirage',
    objective: 'Créer l’effet "groupe de la mort" et lancer immédiatement les discussions dans la salle.',
    pacing: 'Poule A révélée ligne par ligne (7 s) -> Poule B (7 s) -> Premier match annoncé (4 s).',
    soundDesign: 'Roulement bref + impact grave à l’apparition de chaque nom.',
    transitions: 'Ouverture en rideau diagonal 60°.',
    shots: [
      { time: '00–07 s', visual: 'Tableau Poule A : 4 joueurs, clubs et bâtiments.', textOverlay: 'POULE A · 2 QUALIFIÉS' },
      { time: '07–14 s', visual: 'Tableau Poule B : 4 joueurs, clubs et bâtiments.', textOverlay: 'POULE B · 2 QUALIFIÉS' },
      { time: '14–18 s', visual: 'Affiche du match d’ouverture.', textOverlay: 'COUP D’ENVOI DANS 5 MIN' },
    ],
    externalToolPrompt: 'Live browser broadcast sequence directly inside our Grand Écran TV view using real draw state.',
  },
  {
    id: 'annonce-affrontements',
    title: '06. Annonce des Affrontements',
    duration: '15 s',
    ratio: '16:9 TV & 9:16 Story',
    channel: 'Avant chaque match clé & demi-finales',
    objective: 'Faire monter la pression amicale entre deux voisins avant qu’ils s’assoient manette en main.',
    pacing: 'Split-screen gauche/droite (4 s) -> zoom stats réelles observées (6 s) -> coup d’envoi (5 s).',
    soundDesign: 'Basse tendue + sifflet d’engagement.',
    transitions: 'Impact central "VS" qui fend l’écran.',
    shots: [
      { time: '00–05 s', visual: 'Entrée côté gauche (Domicile) et côté droit (Extérieur) avec couleurs clubs.', textOverlay: 'ALEX_204 vs INÈS_308' },
      { time: '05–10 s', visual: 'Bilan réel observé dans le tournoi (MJ, Buts, Diff).', textOverlay: 'REAL MADRID vs PSG · POULE A' },
      { time: '10–15 s', visual: 'Numéro de poste console et minute d’appel.', textOverlay: 'MANETTES EN MAIN · POSTE 1' },
    ],
    externalToolPrompt: 'Google Flow / Veo 3 (16:9, 5s loop background): Subtle dark floodlit stadium turf mist drifting under warm diagonal light beams, slow hypnotic atmospheric motion for split-screen VS overlay, no text.',
  },
  {
    id: 'annonce-finale',
    title: '07. Annonce de la Finale',
    duration: '30 s',
    ratio: '16:9 TV & 9:16',
    channel: 'Écran TV avant la finale (lumières tamisées)',
    objective: 'Faire taire la salle 30 secondes pour transformer la finale en grand moment collectif.',
    pacing: 'Rappel du parcours des 2 finalistes (15 s) -> face-à-face final (10 s) -> lancement (5 s).',
    soundDesign: 'Montée orchestrale moderne/électro sobre (type hymne de coupe) -> silence 0,5 s -> impact "LA FINALE".',
    transitions: 'Match cuts cinématographiques lents puis sec.',
    shots: [
      { time: '00–10 s', visual: 'Scores réels des demi-finales et chemin vers la finale.', textOverlay: 'DE 8 JOUEURS... IL N’EN RESTE QUE 2' },
      { time: '10–22 s', visual: 'Cartes évoluées des deux finalistes face à face.', textOverlay: 'LA FINALE · 1 MATCH · 0 RETOUR' },
      { time: '22–30 s', visual: 'Silhouette du coffre secret en arrière-plan.', textOverlay: 'TOUT SE JOUE MAINTENANT' },
    ],
    externalToolPrompt: 'Google Flow / Veo 3 (16:9, 8s clip): Dramatic low-angle push-in across wet stadium grass through cool evening mist toward two golden floodlight beams converging on center circle, cinematic football final atmosphere, no text.',
  },
  {
    id: 'revelation-recompense',
    title: '08. Révélation de la Récompense Secrète',
    duration: '20 s',
    ratio: '16:9 TV',
    channel: 'Écran TV immédiatement après le coup de sifflet final',
    objective: 'Préserver le mystère absolu jusqu’à la dernière seconde, puis déclencher une vraie explosion de joie.',
    pacing: 'Compte à rebours 3-2-1 -> déverrouillage du sceau -> écran "OUVREZ LE COFFRE EN SALLE".',
    soundDesign: 'Tension grave croissante -> verrou mécanique -> applaudissements/fanfare courte.',
    transitions: 'Ouverture lumineuse dorée maîtrisée (zéro flash agressif).',
    shots: [
      { time: '00–08 s', visual: 'Le coffre verrouillé s’illumine progressivement ; les 3 indices défilent.', textOverlay: 'LE SECRET DE LA SOIRÉE' },
      { time: '08–14 s', visual: 'Compte à rebours 3 · 2 · 1 synchronisé avec l’animateur en salle.', textOverlay: 'DÉVERROUILLAGE EN COURS' },
      { time: '14–20 s', visual: 'Carton neutre laissant la révélation physique se faire dans la pièce.', textOverlay: 'PLACE À LA RÉVÉLATION EN DIRECT' },
    ],
    externalToolPrompt: 'Keep reward strictly secret in all generated media! Use abstract brushed-metal vault door opening with warm golden backlight rim, never depicting the actual prize.',
  },
  {
    id: 'celebration-vainqueur',
    title: '09. Célébration du Vainqueur',
    duration: '25 s',
    ratio: '16:9 TV & 9:16 Story',
    channel: 'Écran TV + Story souvenir partagée le lendemain',
    objective: 'Offrir au vainqueur une carte souvenir et une affiche champion digne d’être repostée immédiatement.',
    pacing: 'Explosion nom du champion (5 s) -> bilan chiffré réel du parcours (10 s) -> carte collector finale (10 s).',
    soundDesign: 'Clameur chaleureuse + thème de clôture solaire.',
    transitions: 'Révélation verticale de la carte "Champion Résidence Cup".',
    shots: [
      { time: '00–06 s', visual: 'Plein écran : nom du vainqueur, chambre et club champion.', textOverlay: 'CHAMPION · RESIDENCE CUP' },
      { time: '06–16 s', visual: 'Vraies stats du tournoi (victoires, buts marqués, score de finale).', textOverlay: 'INVAINCU · BILAN OFFICIEL DU SOIR' },
      { time: '16–25 s', visual: 'Carte Souvenir + Affiche Champion téléchargeable.', textOverlay: 'PROCHAINE ÉDITION · QUI PREND SA PLACE ?' },
    ],
    externalToolPrompt: 'Export directly from the real app Champion Poster & Souvenir Card with live observed tournament score.',
  },
];

export const VALIDATION_CRITERIA: ValidationCriterionItem[] = [
  {
    id: 'rec-football-gaming',
    label: 'Reconnaissance immédiate de l’univers football gaming (en < 3 s)',
    hypothesisTunnel: 4.8,
    hypothesisCage: 4.7,
    hypothesisClubHouse: 4.4,
    baselineLegacy: 1.9,
  },
  {
    id: 'comp-5s',
    label: 'Compréhension de l’événement en 5 secondes (quoi, où, quand)',
    hypothesisTunnel: 4.6,
    hypothesisCage: 4.8,
    hypothesisClubHouse: 4.5,
    baselineLegacy: 3.1,
  },
  {
    id: 'comp-gratuite',
    label: 'Compréhension immédiate de la gratuité (0 € strict)',
    hypothesisTunnel: 4.5,
    hypothesisCage: 4.8,
    hypothesisClubHouse: 4.6,
    baselineLegacy: 3.4,
  },
  {
    id: 'envie-participer',
    label: 'Envie réelle de s’inscrire et de jouer ce soir-là',
    hypothesisTunnel: 4.7,
    hypothesisCage: 4.6,
    hypothesisClubHouse: 4.7,
    baselineLegacy: 2.0,
  },
  {
    id: 'envie-partager',
    label: 'Envie de transférer l’invitation ou l’affiche à un pote de résidence',
    hypothesisTunnel: 4.5,
    hypothesisCage: 4.7,
    hypothesisClubHouse: 4.8,
    baselineLegacy: 1.8,
  },
  {
    id: 'attractivite-carte',
    label: 'Attractivité de la carte joueur (sans photo obligatoire)',
    hypothesisTunnel: 4.8,
    hypothesisCage: 4.5,
    hypothesisClubHouse: 4.7,
    baselineLegacy: 2.3,
  },
  {
    id: 'qualite-percue',
    label: 'Qualité graphique perçue (niveau studio vs projet scolaire)',
    hypothesisTunnel: 4.9,
    hypothesisCage: 4.6,
    hypothesisClubHouse: 4.8,
    baselineLegacy: 2.2,
  },
  {
    id: 'facilite-inscription',
    label: 'Facilité perçue d’inscription et accessibilité (non intimidant)',
    hypothesisTunnel: 4.3,
    hypothesisCage: 4.7,
    hypothesisClubHouse: 4.8,
    baselineLegacy: 3.5,
  },
  {
    id: 'preference-globale',
    label: 'Préférence globale supposée (hypothèse à arbitrer sur le terrain)',
    hypothesisTunnel: 4.7,
    hypothesisCage: 4.6,
    hypothesisClubHouse: 4.7,
    baselineLegacy: 1.9,
  },
];

export const CLUB_KIT_COLORS: Record<string, { primary: string; secondary: string; code: string }> = {
  real: { primary: '#F8FAFC', secondary: '#D4AF37', code: 'RMA' },
  city: { primary: '#6CABDD', secondary: '#1C2C5B', code: 'MCI' },
  psg: { primary: '#004170', secondary: '#DA291C', code: 'PSG' },
  barca: { primary: '#A50044', secondary: '#004D98', code: 'FCB' },
  liverpool: { primary: '#C8102E', secondary: '#F6EB61', code: 'LIV' },
  bayern: { primary: '#DC052D', secondary: '#FFFFFF', code: 'BAY' },
  inter: { primary: '#010E80', secondary: '#111827', code: 'INT' },
  arsenal: { primary: '#EF0107', secondary: '#FFFFFF', code: 'ARS' },
};
