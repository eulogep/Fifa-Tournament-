export type ScreenId =
  | 'roles'
  | 'espace-joueur'
  | 'arene'
  | 'equipes'
  | 'tirage'
  | 'scores'
  | 'pass'
  | 'coffre'
  | 'paris'
  | 'boutique'
  | 'carte-fc'
  | 'battle'
  | 'champion'
  | 'arbitre'
  | 'organisateur'
  | 'vendeur'
  | 'admin'
  | 'console'
  | 'tv'
  | 'sondage';

export type RoleId = 'joueur' | 'organisateur' | 'arbitre' | 'vendeur' | 'admin' | 'spectateur';

export type SelectionMode = 'unique' | 'free' | 'random' | 'balanced';

export interface Club {
  id: string;
  name: string;
  shortName: string;
  countryCode: string;
  league: string;
  stars: '5' | '4.5';
  att: number;
  mid: number;
  def: number;
  ownerId: string | null;
}

export interface ResidentPlayer {
  id: string;
  shortName: string;
  pseudo: string;
  room: string;
  building: string;
  present: boolean;
  poule: 'A' | 'B';
  ovr: number;
  pos: 'ATT' | 'MIL' | 'DEF';
  styleBadge: string;
  stats: {
    vit: number;
    tir: number;
    pas: number;
    dri: number;
    def: number;
    phy: number;
  };
}

export interface TournamentMatch {
  id: string;
  group: 'Poule A' | 'Poule B' | 'Demi-finale 1' | 'Demi-finale 2' | 'Finale';
  poule?: 'A' | 'B';
  homePlayerId: string;
  awayPlayerId: string;
  scoreH: number;
  scoreA: number;
  status: 'À venir' | 'En direct' | 'Terminé';
  validated: boolean;
  note: string;
  scheduledTime: string;
  h2h: string;
  consoleStation?: 'PS5 #1' | 'PS5 #2' | 'PS5 #3';
}

export interface BetCandidate {
  playerId: string;
  odds: string;
  staked: number;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  rewardPts: number;
  completed: boolean;
}

export interface VaultClue {
  id: number;
  title: string;
  copy: string;
  unlocked: boolean;
}

export interface VendorProduct {
  id: string;
  title: string;
  sub: string;
  eur: number;
  pts: number;
  stock: number;
  icon: string;
  active: boolean;
  claimedCount: number;
}

export interface RedemptionTicket {
  id: string;
  code: string;
  title: string;
  buyerLabel: string;
  pts: number;
  delivered: boolean;
}

export interface OrganizerChecklistItem {
  id: string;
  label: string;
  phase: 'Avant' | 'Pendant' | 'Après';
  done: boolean;
}

export type ProposalCategory =
  | 'Organisation & Horaires'
  | 'Matériel & Consoles'
  | 'Ambiance & TV'
  | 'Format & Règles'
  | 'Stand BDE & Snacks';

export type ProposalStatus = 'À étudier' | 'Retenu Éd. #2' | 'Déjà en place';

export interface SurveyResponse {
  id: string;
  author: string;
  role: 'Joueur' | 'Spectateur' | 'Arbitre' | 'Organisateur' | 'Vendeur BDE';
  rating: number;
  preferredFormat: '8 joueurs · 2 poules' | '16 joueurs · 4 poules' | 'Tournoi 2v2 en duo' | 'Championnat semaine';
  preferredSlot: 'Vendredi 20h30' | 'Samedi après-midi' | 'Jeudi soir BDE' | 'Dimanche 17h';
  preferredHalfDuration: '4 min' | '5 min' | '6 min';
  comment: string;
  createdAt: string;
}

export interface ImprovementProposal {
  id: string;
  author: string;
  role: SurveyResponse['role'];
  category: ProposalCategory;
  title: string;
  details: string;
  votes: number;
  upvotedByMe?: boolean;
  status: ProposalStatus;
  createdAt: string;
}

export type ConsoleStationId = 'PS5 #1' | 'PS5 #2' | 'PS5 #3';

export interface ConsoleStation {
  id: ConsoleStationId;
  label: string;
  status: 'Disponible' | 'En match' | 'Hors service';
  idleMinutes: number;
}

export interface EveningMission {
  id: string;
  title: string;
  description: string;
  category: 'Match' | 'Social' | 'Défi' | 'Fair-Play';
  rewardPts: number;
  autoRule?: 'win_1' | 'goals_3' | 'challenge_1';
  manualDone: boolean;
}

export interface FriendlyRematch {
  id: string;
  challengerId: string;
  opponentId: string;
  status: 'Proposée' | 'Acceptée';
  createdAt: string;
}

export interface BestMoment {
  id: string;
  title: string;
  category: 'Meilleur but' | 'Remontada' | 'Moment drôle';
  playersInvolved: string;
  description: string;
  consentConfirmed: boolean;
  createdAt: string;
}

export interface HallOfFameEdition {
  editionNumber: number;
  label: string;
  dateLabel: string;
  champion: string;
  championClub: string;
  runnerUp: string;
  topScorer: string;
  fairPlayWinner: string;
  totalGoals: number;
  highlightNote: string;
}

export interface TournamentIncident {
  id: string;
  matchId: string;
  type: 'Déconnexion' | 'Contestation' | 'Retard' | 'Fair-Play';
  description: string;
  status: 'Ouvert' | 'Résolu';
  createdAt: string;
}

export interface TimelineEvent {
  id: string;
  time: string;
  kind: 'match' | 'walkout' | 'incident' | 'moment' | 'system';
  label: string;
}

export interface TournamentState {
  activePlayerId: string;
  activeRole: RoleId;
  selectionMode: SelectionMode;
  clubsLocked: boolean;
  clubs: Club[];
  players: ResidentPlayer[];
  drawnCount: number;
  separationEnabled: boolean;
  matches: TournamentMatch[];
  activeRefMatchId: string;
  refTimerSeconds: number;
  phase: 'Poules' | 'Demies' | 'Finale';
  pouleAWinner: string;
  pouleBWinner: string;
  grandChampion: string;
  pointsWallet: number;
  voucherEur: number;
  matchProno: 'Chloé' | 'Nul' | 'Sami' | null;
  betCandidates: BetCandidate[];
  challenges: ChallengeItem[];
  vaultOpen: boolean;
  vaultClues: VaultClue[];
  products: VendorProduct[];
  redemptions: RedemptionTicket[];
  tvAnnouncement: string | null;
  organizerChecklist: OrganizerChecklistItem[];
  surveyResponses: SurveyResponse[];
  improvementProposals: ImprovementProposal[];
  // VOLÉE 94 Experience & Smart Organizer
  editionNumber?: number;
  consoles?: ConsoleStation[];
  missions?: EveningMission[];
  rematches?: FriendlyRematch[];
  bestMoments?: BestMoment[];
  hallOfFame?: HallOfFameEdition[];
  incidents?: TournamentIncident[];
  timeline?: TimelineEvent[];
  activeWalkoutMatchId?: string | null;
}
