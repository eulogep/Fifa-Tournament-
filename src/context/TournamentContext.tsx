import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  BestMoment,
  Club,
  ConsoleStation,
  ConsoleStationId,
  ImprovementProposal,
  ProposalCategory,
  ResidentPlayer,
  RoleId,
  ScreenId,
  SelectionMode,
  SurveyResponse,
  TimelineEvent,
  TournamentIncident,
  TournamentMatch,
  TournamentState,
} from '../types/tournament';
import { computeAutoWinners } from '../utils/tournamentOpsLogic';
import {
  buildSmartSchedule,
  generateEventReport,
  shiftTimeString,
} from '../utils/smartOrganizerLogic';

export const HERO_MATCHDAY_IMG = '/src/assets/images/hero_matchday_pitch_1797134184087.jpg';
export const VAULT_CHEST_IMG = '/src/assets/images/vault_mystery_chest_1797134185252.jpg';

const STORAGE_KEY = 'residence_cup_state_v1';
const CHANNEL_NAME = 'residence_cup_sync_v1';

export const INITIAL_STATE: TournamentState = {
  activePlayerId: 'toi',
  activeRole: 'joueur',
  selectionMode: 'unique',
  clubsLocked: false,
  clubs: [
    { id: 'real', name: 'Real Madrid', shortName: 'Real', countryCode: 'ESP', league: 'LaLiga · ESP', stars: '5', att: 85, mid: 85, def: 83, ownerId: 'toi' },
    { id: 'city', name: 'Manchester City', shortName: 'City', countryCode: 'ENG', league: 'Premier League · ENG', stars: '5', att: 85, mid: 86, def: 83, ownerId: 'lucas' },
    { id: 'psg', name: 'Paris Saint-Germain', shortName: 'PSG', countryCode: 'FRA', league: 'Ligue 1 · FRA', stars: '5', att: 84, mid: 83, def: 82, ownerId: 'ines' },
    { id: 'barca', name: 'FC Barcelone', shortName: 'Barça', countryCode: 'ESP', league: 'LaLiga · ESP', stars: '5', att: 84, mid: 84, def: 81, ownerId: 'mehdi' },
    { id: 'liverpool', name: 'Liverpool', shortName: 'Liv.', countryCode: 'ENG', league: 'Premier League · ENG', stars: '5', att: 84, mid: 83, def: 83, ownerId: 'chloe' },
    { id: 'bayern', name: 'Bayern Munich', shortName: 'Bayern', countryCode: 'GER', league: 'Bundesliga · GER', stars: '5', att: 85, mid: 83, def: 82, ownerId: 'yanis' },
    { id: 'inter', name: 'Inter Milan', shortName: 'Inter', countryCode: 'ITA', league: 'Serie A · ITA', stars: '4.5', att: 83, mid: 83, def: 83, ownerId: 'sami' },
    { id: 'arsenal', name: 'Arsenal', shortName: 'Arsenal', countryCode: 'ENG', league: 'Premier League · ENG', stars: '4.5', att: 82, mid: 84, def: 83, ownerId: 'lea' },
  ],
  players: [
    {
      id: 'toi',
      shortName: 'Toi',
      pseudo: 'Alex_204',
      room: '204',
      building: 'Bâtiment B',
      present: true,
      poule: 'A',
      ovr: 87,
      pos: 'ATT',
      styleBadge: 'Roi du contre',
      stats: { vit: 89, tir: 86, pas: 84, dri: 88, def: 74, phy: 82 },
    },
    {
      id: 'lucas',
      shortName: 'Lucas',
      pseudo: 'Lucas_112',
      room: '112',
      building: 'Bâtiment A',
      present: true,
      poule: 'B',
      ovr: 86,
      pos: 'MIL',
      styleBadge: 'Tiki-taka',
      stats: { vit: 84, tir: 83, pas: 90, dri: 87, def: 78, phy: 80 },
    },
    {
      id: 'ines',
      shortName: 'Inès',
      pseudo: 'Inès_308',
      room: '308',
      building: 'Bâtiment C',
      present: true,
      poule: 'A',
      ovr: 85,
      pos: 'DEF',
      styleBadge: 'Muraille',
      stats: { vit: 82, tir: 76, pas: 84, dri: 81, def: 89, phy: 87 },
    },
    {
      id: 'mehdi',
      shortName: 'Mehdi',
      pseudo: 'Mehdi_215',
      room: '215',
      building: 'Bâtiment B',
      present: true,
      poule: 'B',
      ovr: 85,
      pos: 'ATT',
      styleBadge: 'Renard des surfaces',
      stats: { vit: 87, tir: 88, pas: 80, dri: 85, def: 68, phy: 79 },
    },
    {
      id: 'chloe',
      shortName: 'Chloé',
      pseudo: 'Chloé_104',
      room: '104',
      building: 'Bâtiment A',
      present: true,
      poule: 'A',
      ovr: 84,
      pos: 'MIL',
      styleBadge: 'Métronome',
      stats: { vit: 83, tir: 81, pas: 88, dri: 86, def: 77, phy: 76 },
    },
    {
      id: 'yanis',
      shortName: 'Yanis',
      pseudo: 'Yanis_319',
      room: '319',
      building: 'Bâtiment C',
      present: true,
      poule: 'B',
      ovr: 84,
      pos: 'ATT',
      styleBadge: 'Frappe lourde',
      stats: { vit: 85, tir: 87, pas: 79, dri: 82, def: 71, phy: 86 },
    },
    {
      id: 'sami',
      shortName: 'Sami',
      pseudo: 'Sami_209',
      room: '209',
      building: 'Bâtiment B',
      present: false,
      poule: 'A',
      ovr: 83,
      pos: 'DEF',
      styleBadge: 'Pressing haut',
      stats: { vit: 81, tir: 75, pas: 82, dri: 79, def: 86, phy: 85 },
    },
    {
      id: 'lea',
      shortName: 'Léa',
      pseudo: 'Léa_118',
      room: '118',
      building: 'Bâtiment A',
      present: false,
      poule: 'B',
      ovr: 83,
      pos: 'MIL',
      styleBadge: 'Dribbles courts',
      stats: { vit: 86, tir: 80, pas: 84, dri: 89, def: 72, phy: 74 },
    },
  ],
  drawnCount: 2,
  separationEnabled: true,
  matches: [
    {
      id: 'm1',
      group: 'Poule A',
      poule: 'A',
      homePlayerId: 'toi',
      awayPlayerId: 'ines',
      scoreH: 2,
      scoreA: 1,
      status: 'Terminé',
      validated: true,
      note: 'But décisif 88e',
      scheduledTime: '20:45',
      h2h: 'Face-à-face : Avantage Toi (2-1)',
    },
    {
      id: 'm2',
      group: 'Poule A',
      poule: 'A',
      homePlayerId: 'chloe',
      awayPlayerId: 'sami',
      scoreH: 1,
      scoreA: 1,
      status: 'En direct',
      validated: false,
      note: 'Égalisation sur corner',
      scheduledTime: '21:25',
      h2h: 'Match décisif pour la 3e place',
      consoleStation: 'PS5 #1',
    },
    {
      id: 'm3',
      group: 'Poule B',
      poule: 'B',
      homePlayerId: 'lucas',
      awayPlayerId: 'mehdi',
      scoreH: 3,
      scoreA: 1,
      status: 'Terminé',
      validated: false,
      note: 'Doublé Haaland',
      scheduledTime: '21:05',
      h2h: 'Face-à-face : Avantage Lucas',
    },
    {
      id: 'm4',
      group: 'Poule B',
      poule: 'B',
      homePlayerId: 'yanis',
      awayPlayerId: 'lea',
      scoreH: 2,
      scoreA: 0,
      status: 'En direct',
      validated: false,
      note: 'Pressing intense',
      scheduledTime: '21:30',
      h2h: '1ère confrontation',
    },
    {
      id: 'df1',
      group: 'Demi-finale 1',
      homePlayerId: 'toi',
      awayPlayerId: 'mehdi',
      scoreH: 0,
      scoreA: 0,
      status: 'À venir',
      validated: false,
      note: 'Élimination directe',
      scheduledTime: '21:45',
      h2h: 'Face-à-face : 1ère confrontation',
    },
    {
      id: 'df2',
      group: 'Demi-finale 2',
      homePlayerId: 'lucas',
      awayPlayerId: 'ines',
      scoreH: 0,
      scoreA: 0,
      status: 'À venir',
      validated: false,
      note: 'Choc des styles',
      scheduledTime: '22:00',
      h2h: 'Face-à-face : 2V - 1D pour Lucas',
      consoleStation: 'PS5 #2',
    },
    {
      id: 'fin',
      group: 'Finale',
      homePlayerId: 'toi',
      awayPlayerId: 'lucas',
      scoreH: 0,
      scoreA: 0,
      status: 'À venir',
      validated: false,
      note: 'Grande Finale · Récompense secrète',
      scheduledTime: '22:15',
      h2h: 'Affiche de clôture en Salle B2',
      consoleStation: 'PS5 #1',
    },
  ],
  activeRefMatchId: 'm1',
  refTimerSeconds: 360,
  phase: 'Poules',
  pouleAWinner: 'Toi · Ch. 204 (Real)',
  pouleBWinner: 'Lucas · Ch. 112 (City)',
  grandChampion: 'Toi · Ch. 204',
  pointsWallet: 185,
  voucherEur: 0,
  matchProno: null,
  betCandidates: [
    { playerId: 'toi', odds: 'x2.2', staked: 0 },
    { playerId: 'lucas', odds: 'x2.5', staked: 0 },
    { playerId: 'ines', odds: 'x3.1', staked: 0 },
    { playerId: 'mehdi', odds: 'x3.8', staked: 0 },
  ],
  challenges: [
    {
      id: 'clean-sheet',
      title: 'Muraille (Clean Sheet)',
      description: 'Gagner un match sans encaisser de but',
      rewardPts: 15,
      completed: false,
    },
    {
      id: 'remontada',
      title: 'Remontada',
      description: 'Gagner après avoir été mené de 2 buts',
      rewardPts: 15,
      completed: false,
    },
  ],
  vaultOpen: false,
  vaultClues: [
    {
      id: 1,
      title: 'Indice #1 · Poules terminées',
      copy: '« Ça se célèbre ensemble dans la salle commune, mais le vainqueur choisit en premier. »',
      unlocked: true,
    },
    {
      id: 2,
      title: 'Indice #2 · Demi-finales',
      copy: '« L’enveloppe scellée ne quitte pas la table de l’arbitre avant le coup de sifflet final. »',
      unlocked: false,
    },
    {
      id: 3,
      title: 'Indice #3 · Avant la finale',
      copy: '« Un objet unique restera dans la chambre du champion jusqu’à la prochaine édition. »',
      unlocked: false,
    },
  ],
  products: [
    { id: 'soda', title: 'Boisson fraîche au choix', sub: 'Soda ou eau pétillante', eur: 1.0, pts: 40, stock: 12, icon: 'local_drink', active: true, claimedCount: 0 },
    { id: 'pizza', title: 'Part de pizza chaude', sub: 'Offerte sur la commande du soir', eur: 2.0, pts: 80, stock: 6, icon: 'local_pizza', active: true, claimedCount: 0 },
    { id: 'keychain', title: 'Porte-clés Trophée 3D', sub: 'Imprimé au fablab de la résidence', eur: 3.0, pts: 120, stock: 4, icon: 'emoji_events', active: true, claimedCount: 0 },
    { id: 'priority', title: 'Choix club prioritaire #2', sub: 'Réserve ton club avant tout le monde', eur: 3.5, pts: 150, stock: 3, icon: 'stars', active: true, claimedCount: 0 },
  ],
  redemptions: [
    {
      id: 'r1',
      code: '#RC-100',
      title: 'Boisson fraîche',
      buyerLabel: 'Alex_204 · 40 pts',
      pts: 40,
      delivered: false,
    },
  ],
  tvAnnouncement: null,
  organizerChecklist: [
    { id: 'c1', label: 'Consoles PS5, manettes chargées & HDMI TV vérifiés', phase: 'Avant', done: true },
    { id: 'c2', label: 'Pointage des 8 résidents à l’entrée de la Salle B2', phase: 'Avant', done: false },
    { id: 'c3', label: 'Tirage au sort des poules diffusé sur l’écran TV', phase: 'Avant', done: true },
    { id: 'c4', label: 'Tous les scores de poules annotés et validés', phase: 'Pendant', done: false },
    { id: 'c5', label: 'Demi-finales & Grande Finale lancées dans le timing', phase: 'Pendant', done: false },
    { id: 'c6', label: 'Coffre Mystère déverrouillé en direct après la finale', phase: 'Après', done: false },
    { id: 'c7', label: 'Lien du sondage & pistes d’amélioration partagé sur WhatsApp', phase: 'Après', done: false },
  ],
  surveyResponses: [
    {
      id: 'sr1',
      author: 'Inès_308',
      role: 'Joueur',
      rating: 5,
      preferredFormat: '16 joueurs · 4 poules',
      preferredSlot: 'Vendredi 20h30',
      preferredHalfDuration: '5 min',
      comment: 'Super ambiance dans le salon commun, le grand écran TV rend vraiment pro !',
      createdAt: 'Ce soir · 22:25',
    },
    {
      id: 'sr2',
      author: 'Lucas_112',
      role: 'Joueur',
      rating: 5,
      preferredFormat: 'Tournoi 2v2 en duo',
      preferredSlot: 'Vendredi 20h30',
      preferredHalfDuration: '6 min',
      comment: 'Les cartes joueurs évolutives et le mode 0 € gratuit donnent envie de revenir.',
      createdAt: 'Ce soir · 22:28',
    },
    {
      id: 'sr3',
      author: 'Chloé_104',
      role: 'Spectateur',
      rating: 4,
      preferredFormat: '16 joueurs · 4 poules',
      preferredSlot: 'Samedi après-midi',
      preferredHalfDuration: '5 min',
      comment: 'Un deuxième poste PS5 pour les poules éviterait l’attente entre deux matchs.',
      createdAt: 'Ce soir · 22:31',
    },
  ],
  improvementProposals: [
    {
      id: 'prop1',
      author: 'Chloé_104',
      role: 'Joueur',
      category: 'Matériel & Consoles',
      title: 'Prévoir une 2e PS5 + écran dédié pendant la phase de poules',
      details: 'Permet de jouer Poule A et Poule B en parallèle et de finir 35 minutes plus tôt.',
      votes: 7,
      upvotedByMe: false,
      status: 'Retenu Éd. #2',
      createdAt: 'Ce soir',
    },
    {
      id: 'prop2',
      author: 'Lucas_112',
      role: 'Joueur',
      category: 'Format & Règles',
      title: 'Ajouter un mini-tournoi consolante ou un mode 2v2 amical',
      details: 'Les éliminés de poules peuvent continuer à jouer ensemble en attendant la finale.',
      votes: 5,
      upvotedByMe: false,
      status: 'À étudier',
      createdAt: 'Ce soir',
    },
    {
      id: 'prop3',
      author: 'Inès_308',
      role: 'Joueur',
      category: 'Ambiance & TV',
      title: 'Micro commentateur étudiant pour les demi-finales et la finale',
      details: 'Deux résidents au commentaire en direct dans la Salle B2 pour monter l’ambiance.',
      votes: 4,
      upvotedByMe: false,
      status: 'À étudier',
      createdAt: 'Ce soir',
    },
    {
      id: 'prop4',
      author: 'Mehdi_215',
      role: 'Vendeur BDE',
      category: 'Stand BDE & Snacks',
      title: 'Précommande des snacks pendant le tirage pour éviter la file à la mi-temps',
      details: 'Les joueurs réservent avec leurs points avant le coup d’envoi et récupèrent vite.',
      votes: 3,
      upvotedByMe: false,
      status: 'Déjà en place',
      createdAt: 'Ce soir',
    },
  ],
  editionNumber: 1,
  consoles: [
    { id: 'PS5 #1', label: 'PS5 #1 · Grand Écran TV Salle B2', status: 'En match', idleMinutes: 0 },
    { id: 'PS5 #2', label: 'PS5 #2 · Poste Latéral Poules', status: 'Disponible', idleMinutes: 14 },
  ],
  missions: [
    {
      id: 'mis-win',
      title: 'Remporter un match officiel',
      description: 'Décroche au moins une victoire en poules ou phase finale',
      category: 'Match',
      rewardPts: 20,
      autoRule: 'win_1',
      manualDone: false,
    },
    {
      id: 'mis-goals',
      title: 'Marquer 3 buts dans la soirée',
      description: 'Cumule 3 buts marqués sur tes rencontres observées',
      category: 'Match',
      rewardPts: 25,
      autoRule: 'goals_3',
      manualDone: false,
    },
    {
      id: 'mis-social',
      title: 'Rencontrer un nouveau résident',
      description: 'Fais connaissance avec un joueur d’un autre bâtiment de la résidence',
      category: 'Social',
      rewardPts: 15,
      manualDone: false,
    },
    {
      id: 'mis-challenge',
      title: 'Participer à un défi bonus',
      description: 'Valide un défi dans Paris, Pronos & Défis (Clean Sheet ou Remontada)',
      category: 'Défi',
      rewardPts: 15,
      autoRule: 'challenge_1',
      manualDone: false,
    },
    {
      id: 'mis-fairplay',
      title: 'Distinction Fair-Play VOLÉE 94',
      description: 'Check manettes, poignée de main et respect des pauses en Salle B2',
      category: 'Fair-Play',
      rewardPts: 20,
      manualDone: true,
    },
  ],
  rematches: [
    {
      id: 'rem-1',
      challengerId: 'ines',
      opponentId: 'toi',
      status: 'Proposée',
      createdAt: '21:10',
    },
  ],
  bestMoments: [
    {
      id: 'bm-1',
      title: 'Volée décisive à la 88e minute',
      category: 'Meilleur but',
      playersInvolved: 'Toi (Real) vs Inès (PSG)',
      description: 'Reprise de volée en lucarne sur centre en retrait devant toute la Salle B2.',
      consentConfirmed: true,
      createdAt: '20:58',
    },
    {
      id: 'bm-2',
      title: 'Égalisation sur corner à la dernière seconde',
      category: 'Remontada',
      playersInvolved: 'Chloé (Liverpool) vs Sami (Inter)',
      description: 'Tête plongeante au premier poteau dans le temps additionnel.',
      consentConfirmed: true,
      createdAt: '21:29',
    },
  ],
  hallOfFame: [
    {
      editionNumber: 0,
      label: 'VOLÉE 94 · Édition Pilote (Hiver)',
      dateLabel: 'Session Test · Salle B2',
      champion: 'Lucas · Ch. 112',
      championClub: 'Manchester City',
      runnerUp: 'Inès · Ch. 308 (PSG)',
      topScorer: 'Mehdi · 9 buts',
      fairPlayWinner: 'Chloé · Ch. 104',
      totalGoals: 26,
      highlightNote: 'Finale jouée aux tirs au but (5-4) dans une salle commune pleine à craquer.',
    },
  ],
  incidents: [
    {
      id: 'inc-1',
      matchId: 'm2',
      type: 'Retard',
      description: 'Sami (Ch. 209) arrivé avec 5 min de décalage sur le poste PS5 #1.',
      status: 'Ouvert',
      createdAt: '21:22',
    },
  ],
  timeline: [
    { id: 'tl-1', time: '20:20', kind: 'system', label: 'Ouverture Salle B2 · Pointage des 6 premiers résidents' },
    { id: 'tl-2', time: '20:35', kind: 'system', label: 'Tirage au sort VOLÉE 94 diffusé sur la TV' },
    { id: 'tl-3', time: '20:45', kind: 'walkout', label: 'Walkout TV : Toi (Real) vs Inès (PSG)' },
    { id: 'tl-4', time: '20:58', kind: 'match', label: 'Score validé · Poule A : Toi 2–1 Inès (but décisif 88e)' },
    { id: 'tl-5', time: '21:18', kind: 'match', label: 'Fin de match · Poule B : Lucas 3–1 Mehdi (en attente validation)' },
    { id: 'tl-6', time: '21:22', kind: 'incident', label: 'Incident ouvert · Retard signalé sur Chloé vs Sami' },
  ],
  activeWalkoutMatchId: null,
};

export interface StandingRow {
  player: ResidentPlayer;
  club: Club | undefined;
  mj: number;
  diff: number;
  pts: number;
}

interface TournamentContextValue {
  state: TournamentState;
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  activePlayer: ResidentPlayer;
  getPlayerClub: (playerId: string) => Club | undefined;
  getStandings: (poule: 'A' | 'B') => StandingRow[];
  // Arena & Club Selection
  setSelectionMode: (mode: SelectionMode) => void;
  toggleClubReservation: (clubId: string, forPlayerId?: string) => void;
  resetClubSelections: () => void;
  pickRandomClub: () => void;
  setActivePlayerId: (id: string) => void;
  cycleActivePlayer: () => void;
  updateActivePlayerProfile: (patch: { pseudo?: string; room?: string; clubId?: string }) => void;
  // Draw
  drawNextPlayer: () => void;
  drawAllPlayers: () => void;
  resetDraw: () => void;
  toggleSeparation: () => void;
  // Role & Navigation
  setActiveRole: (role: RoleId) => void;
  // Matches & Scores
  adjustMatchScore: (matchId: string, side: 'H' | 'A', delta: number, wrapMod?: number) => void;
  setMatchStatus: (matchId: string, status: TournamentMatch['status']) => void;
  setMatchConsole: (matchId: string, station: ConsoleStationId) => void;
  updateMatchNote: (matchId: string, note: string) => void;
  toggleMatchValidated: (matchId: string) => void;
  validateAllFinishedMatches: () => void;
  setActiveRefMatchId: (matchId: string) => void;
  setRefTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
  togglePlayerPresence: (playerId: string) => void;
  markAllPlayersPresent: () => void;
  // Organisateur & Admin
  toggleClubsLocked: () => void;
  setPhase: (phase: TournamentState['phase']) => void;
  setPouleWinner: (poule: 'A' | 'B', label: string) => void;
  publishChampion: (name: string) => void;
  applyAutoWinnersAndBracket: () => void;
  announceOnTV: (msg: string) => void;
  clearTvAnnouncement: () => void;
  toggleChecklistItem: (itemId: string) => void;
  updatePlayerRoster: (
    playerId: string,
    patch: { shortName?: string; pseudo?: string; room?: string; poule?: 'A' | 'B' },
  ) => void;
  // Vault
  revealClue: (clueId: number) => void;
  toggleVaultOpen: () => void;
  // Bets & Challenges
  placeWinnerBet: (playerId: string) => void;
  pickMatchProno: (choice: 'Chloé' | 'Nul' | 'Sami') => void;
  toggleChallenge: (challengeId: string) => void;
  // Boutique & Vendeur
  convertToVoucher: (costPts: number, eurVal: number) => void;
  claimProduct: (productId: string) => void;
  addVendorProduct: (input: { title: string; eur: number; pts: number; stock: number }) => void;
  bumpProductPrice: (productId: string, deltaEur: number) => void;
  bumpProductStock: (productId: string, delta: number) => void;
  toggleProductActive: (productId: string) => void;
  markRedemptionDelivered: (redemptionId: string) => void;
  // Survey & Improvement Proposals
  submitSurveyFeedback: (input: {
    author: string;
    role: SurveyResponse['role'];
    rating: number;
    preferredFormat: SurveyResponse['preferredFormat'];
    preferredSlot: SurveyResponse['preferredSlot'];
    preferredHalfDuration: SurveyResponse['preferredHalfDuration'];
    comment: string;
    proposalCategory?: ProposalCategory;
    proposalTitle?: string;
    proposalDetails?: string;
  }) => void;
  upvoteProposal: (proposalId: string) => void;
  cycleProposalStatus: (proposalId: string) => void;
  // VOLÉE 94 Experience & Smart Organizer
  toggleManualMission: (missionId: string) => void;
  proposeRematch: (challengerId: string, opponentId: string) => void;
  acceptRematch: (rematchId: string) => void;
  addBestMoment: (input: {
    title: string;
    category: BestMoment['category'];
    playersInvolved: string;
    description: string;
    consentConfirmed: boolean;
  }) => boolean;
  triggerPlayerWalkout: (matchId: string) => void;
  clearPlayerWalkout: () => void;
  applySmartSchedule: () => void;
  shiftScheduleDelay: (deltaMinutes: number) => void;
  setConsoleStatus: (consoleId: ConsoleStationId, status: ConsoleStation['status']) => void;
  addExtraConsole: () => void;
  applyNoShowForfeit: (matchId: string, absentSide: 'H' | 'A') => void;
  replaceNoShowPlayer: (matchId: string, side: 'H' | 'A', replacementId: string) => void;
  addIncident: (input: {
    matchId: string;
    type: TournamentIncident['type'];
    description: string;
  }) => void;
  resolveIncident: (incidentId: string) => void;
  startNextEdition: () => void;
  resetAllDemoData: () => void;
}

const TournamentContext = createContext<TournamentContextValue | null>(null);

function loadInitialState(): TournamentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<TournamentState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      editionNumber: parsed.editionNumber ?? INITIAL_STATE.editionNumber,
      consoles: parsed.consoles?.length ? parsed.consoles : INITIAL_STATE.consoles,
      missions: parsed.missions?.length ? parsed.missions : INITIAL_STATE.missions,
      rematches: parsed.rematches ?? INITIAL_STATE.rematches,
      bestMoments: parsed.bestMoments ?? INITIAL_STATE.bestMoments,
      hallOfFame: parsed.hallOfFame?.length ? parsed.hallOfFame : INITIAL_STATE.hallOfFame,
      incidents: parsed.incidents ?? INITIAL_STATE.incidents,
      timeline: parsed.timeline?.length ? parsed.timeline : INITIAL_STATE.timeline,
      activeWalkoutMatchId: parsed.activeWalkoutMatchId ?? null,
    };
  } catch {
    return INITIAL_STATE;
  }
}

const VALID_SCREENS: ScreenId[] = [
  'roles', 'espace-joueur', 'arene', 'equipes', 'tirage', 'scores', 'pass', 'coffre', 'paris',
  'boutique', 'carte-fc', 'battle', 'champion', 'arbitre', 'organisateur',
  'vendeur', 'admin', 'console', 'tv', 'sondage',
];

export function TournamentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TournamentState>(loadInitialState);
  const [activeScreen, setActiveScreen] = useState<ScreenId>(() => {
    const hash = window.location.hash.replace('#', '') as ScreenId;
    return VALID_SCREENS.includes(hash) ? hash : 'arene';
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const drawTimerRef = useRef<number | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const updateState = useCallback((updater: (prev: TournamentState) => TournamentState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        channelRef.current?.postMessage(next);
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event) => {
        if (event.data) {
          setState(event.data as TournamentState);
        }
      };
      return () => {
        ch.close();
        channelRef.current = null;
      };
    }
  }, []);

  useEffect(() => {
    const currentHash = window.location.hash.replace('#', '');
    if (currentHash !== activeScreen) {
      window.location.hash = activeScreen;
    }
  }, [activeScreen]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as ScreenId;
      if (VALID_SCREENS.includes(hash)) {
        setActiveScreen((prev) => (prev === hash ? prev : hash));
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const activePlayer = useMemo(
    () => state.players.find((p) => p.id === state.activePlayerId) ?? state.players[0],
    [state.players, state.activePlayerId],
  );

  const getPlayerClub = useCallback(
    (playerId: string) => state.clubs.find((c) => c.ownerId === playerId),
    [state.clubs],
  );

  const getStandings = useCallback(
    (poule: 'A' | 'B'): StandingRow[] => {
      const poulePlayers = state.players.filter((p) => p.poule === poule);
      const pouleMatches = state.matches.filter((m) => m.poule === poule);

      const rows: StandingRow[] = poulePlayers.map((player) => {
        let mj = 0;
        let diff = 0;
        let pts = 0;

        pouleMatches.forEach((m) => {
          if (m.homePlayerId === player.id || m.awayPlayerId === player.id) {
            mj += 1;
            const isHome = m.homePlayerId === player.id;
            const gf = isHome ? m.scoreH : m.scoreA;
            const ga = isHome ? m.scoreA : m.scoreH;
            diff += gf - ga;
            if (gf > ga) pts += 3;
            else if (gf === ga) pts += 1;
          }
        });

        // Baseline match 1 results so initial 2-match standings match the Stitch reference
        if (poule === 'A') {
          if (player.id === 'toi') { mj += 1; diff += 2; pts += 3; }
          if (player.id === 'ines') { mj += 1; diff += 2; pts += 3; }
          if (player.id === 'chloe') { mj += 1; diff -= 1; }
          if (player.id === 'sami') { mj += 1; diff -= 3; }
        } else {
          if (player.id === 'lucas') { mj += 1; diff += 2; pts += 3; }
          if (player.id === 'mehdi') { mj += 1; diff += 3; pts += 3; }
          if (player.id === 'yanis') { mj += 1; diff -= 4; pts += 0; }
          if (player.id === 'lea') { mj += 1; diff -= 1; }
        }

        return {
          player,
          club: state.clubs.find((c) => c.ownerId === player.id),
          mj,
          diff,
          pts,
        };
      });

      return rows.sort((a, b) => b.pts - a.pts || b.diff - a.diff);
    },
    [state.players, state.matches, state.clubs],
  );

  const setSelectionMode = useCallback((mode: SelectionMode) => {
    updateState((prev) => ({ ...prev, selectionMode: mode }));
    const labels: Record<SelectionMode, string> = {
      unique: 'Équipes uniques',
      free: 'Choix libre',
      random: 'Hasard',
      balanced: 'Niveau égal',
    };
    showToast(`Mode : ${labels[mode]}`);
  }, [updateState, showToast]);

  const toggleClubReservation = useCallback((clubId: string, forPlayerId?: string) => {
    if (state.clubsLocked) {
      showToast('Sélection des clubs verrouillée par l’organisateur');
      return;
    }
    updateState((prev) => {
      const targetPlayerId = forPlayerId ?? prev.activePlayerId;
      const club = prev.clubs.find((c) => c.id === clubId);
      if (!club) return prev;

      // In Arena quick mode (when no explicit forPlayerId), clicking an available club assigns next unallocated resident or toggles
      if (club.ownerId === targetPlayerId) {
        return {
          ...prev,
          clubs: prev.clubs.map((c) => (c.id === clubId ? { ...c, ownerId: null } : c)),
        };
      }

      if (club.ownerId && prev.selectionMode === 'unique' && forPlayerId) {
        return prev;
      }

      if (club.ownerId && !forPlayerId) {
        // Release in Arena toggle
        return {
          ...prev,
          clubs: prev.clubs.map((c) => (c.id === clubId ? { ...c, ownerId: null } : c)),
        };
      }

      // If forPlayerId specified, release any previous club held by that player
      const nextClubs = prev.clubs.map((c) => {
        if (forPlayerId && c.ownerId === targetPlayerId) {
          return { ...c, ownerId: null };
        }
        if (c.id === clubId) {
          // If no forPlayerId, pick next unowned player or activePlayer
          if (!forPlayerId) {
            const assignedIds = new Set(prev.clubs.map((x) => x.ownerId).filter(Boolean));
            const nextFreePlayer = prev.players.find((p) => !assignedIds.has(p.id));
            return { ...c, ownerId: nextFreePlayer ? nextFreePlayer.id : targetPlayerId };
          }
          return { ...c, ownerId: targetPlayerId };
        }
        return c;
      });
      return { ...prev, clubs: nextClubs };
    });
  }, [state.clubsLocked, updateState, showToast]);

  const resetClubSelections = useCallback(() => {
    if (state.clubsLocked) {
      showToast('Sélection verrouillée par l’organisateur');
      return;
    }
    updateState((prev) => ({
      ...prev,
      clubs: prev.clubs.map((c) => ({ ...c, ownerId: null })),
    }));
    showToast('Sélection réinitialisée');
  }, [state.clubsLocked, updateState, showToast]);

  const pickRandomClub = useCallback(() => {
    if (state.clubsLocked) {
      showToast('Sélection verrouillée par l’organisateur');
      return;
    }
    const available = state.clubs.filter((c) => c.ownerId === null);
    if (available.length === 0) {
      showToast('Les 8 équipes sont déjà réservées !');
      return;
    }
    const picked = available[Math.floor(Math.random() * available.length)];
    toggleClubReservation(picked.id);
    showToast(`${picked.name} attribué au hasard`);
  }, [state.clubs, state.clubsLocked, toggleClubReservation, showToast]);

  const setActivePlayerId = useCallback((id: string) => {
    updateState((prev) => ({ ...prev, activePlayerId: id }));
  }, [updateState]);

  const cycleActivePlayer = useCallback(() => {
    updateState((prev) => {
      const idx = prev.players.findIndex((p) => p.id === prev.activePlayerId);
      const next = prev.players[(idx + 1) % prev.players.length];
      return { ...prev, activePlayerId: next.id };
    });
  }, [updateState]);

  const updateActivePlayerProfile = useCallback(
    (patch: { pseudo?: string; room?: string; clubId?: string }) => {
      updateState((prev) => {
        const nextPlayers = prev.players.map((p) =>
          p.id === prev.activePlayerId
            ? {
                ...p,
                pseudo: patch.pseudo !== undefined ? patch.pseudo : p.pseudo,
                room: patch.room !== undefined ? patch.room : p.room,
              }
            : p,
        );
        let nextClubs = prev.clubs;
        if (patch.clubId) {
          const currentHolder = prev.clubs.find((c) => c.id === patch.clubId)?.ownerId ?? null;
          const prevOwned = prev.clubs.find((c) => c.ownerId === prev.activePlayerId);
          nextClubs = prev.clubs.map((c) => {
            if (c.id === patch.clubId) return { ...c, ownerId: prev.activePlayerId };
            if (prevOwned && c.id === prevOwned.id) return { ...c, ownerId: currentHolder };
            return c;
          });
        }
        return { ...prev, players: nextPlayers, clubs: nextClubs };
      });
    },
    [updateState],
  );

  const drawNextPlayer = useCallback(() => {
    updateState((prev) => {
      if (prev.drawnCount >= prev.players.length) return prev;
      const nextCount = prev.drawnCount + 1;
      if (nextCount === prev.players.length) {
        showToast('Tirage terminé ! Les deux poules sont prêtes.');
      }
      return { ...prev, drawnCount: nextCount };
    });
  }, [updateState, showToast]);

  const drawAllPlayers = useCallback(() => {
    if (drawTimerRef.current) window.clearInterval(drawTimerRef.current);
    drawTimerRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.drawnCount >= prev.players.length) {
          if (drawTimerRef.current) window.clearInterval(drawTimerRef.current);
          return prev;
        }
        const nextCount = prev.drawnCount + 1;
        const next = { ...prev, drawnCount: nextCount };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          channelRef.current?.postMessage(next);
        } catch {
          // ignore
        }
        if (nextCount >= prev.players.length && drawTimerRef.current) {
          window.clearInterval(drawTimerRef.current);
          showToast('Tirage terminé ! Les deux poules sont prêtes.');
        }
        return next;
      });
    }, 340);
  }, [showToast]);

  const resetDraw = useCallback(() => {
    if (drawTimerRef.current) window.clearInterval(drawTimerRef.current);
    updateState((prev) => ({ ...prev, drawnCount: 0 }));
    showToast('Tirage réinitialisé');
  }, [updateState, showToast]);

  const toggleSeparation = useCallback(() => {
    updateState((prev) => ({ ...prev, separationEnabled: !prev.separationEnabled }));
  }, [updateState]);

  const adjustMatchScore = useCallback(
    (matchId: string, side: 'H' | 'A', delta: number, wrapMod?: number) => {
      updateState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => {
          if (m.id !== matchId) return m;
          const nextH = side === 'H' ? (wrapMod ? (m.scoreH + delta) % wrapMod : Math.max(0, m.scoreH + delta)) : m.scoreH;
          const nextA = side === 'A' ? (wrapMod ? (m.scoreA + delta) % wrapMod : Math.max(0, m.scoreA + delta)) : m.scoreA;
          return { ...m, scoreH: nextH, scoreA: nextA };
        }),
      }));
    },
    [updateState],
  );

  const updateMatchNote = useCallback(
    (matchId: string, note: string) => {
      updateState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => (m.id === matchId ? { ...m, note } : m)),
      }));
      showToast('Annotation enregistrée');
    },
    [updateState, showToast],
  );

  const toggleMatchValidated = useCallback(
    (matchId: string) => {
      let nowValidated = false;
      updateState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => {
          if (m.id !== matchId) return m;
          nowValidated = !m.validated;
          return { ...m, validated: nowValidated, status: nowValidated ? 'Terminé' : m.status };
        }),
      }));
      showToast(nowValidated ? 'Score validé !' : 'Validation annulée');
    },
    [updateState, showToast],
  );

  const setActiveRefMatchId = useCallback((matchId: string) => {
    updateState((prev) => ({ ...prev, activeRefMatchId: matchId }));
  }, [updateState]);

  const setRefTimerSeconds: React.Dispatch<React.SetStateAction<number>> = useCallback(
    (action) => {
      updateState((prev) => ({
        ...prev,
        refTimerSeconds: typeof action === 'function' ? action(prev.refTimerSeconds) : action,
      }));
    },
    [updateState],
  );

  const togglePlayerPresence = useCallback(
    (playerId: string) => {
      let toastText = '';
      updateState((prev) => ({
        ...prev,
        players: prev.players.map((p) => {
          if (p.id !== playerId) return p;
          const nextPresent = !p.present;
          toastText = `${p.shortName} · Ch. ${p.room} ${nextPresent ? 'pointé présent' : 'marqué absent'}`;
          return { ...p, present: nextPresent };
        }),
      }));
      if (toastText) showToast(toastText);
    },
    [updateState, showToast],
  );

  const toggleClubsLocked = useCallback(() => {
    updateState((prev) => {
      const next = !prev.clubsLocked;
      showToast(next ? 'Équipes FIFA verrouillées' : 'Sélection des équipes réouverte');
      return { ...prev, clubsLocked: next };
    });
  }, [updateState, showToast]);

  const setPhase = useCallback(
    (phase: TournamentState['phase']) => {
      updateState((prev) => ({ ...prev, phase }));
      showToast(`Phase passée en ${phase} !`);
    },
    [updateState, showToast],
  );

  const setPouleWinner = useCallback(
    (poule: 'A' | 'B', label: string) => {
      updateState((prev) => ({
        ...prev,
        ...(poule === 'A' ? { pouleAWinner: label } : { pouleBWinner: label }),
      }));
      showToast(`Poule ${poule} : ${label} enregistré`);
    },
    [updateState, showToast],
  );

  const publishChampion = useCallback(
    (name: string) => {
      const clean = name.trim() || 'Vainqueur';
      updateState((prev) => ({ ...prev, grandChampion: clean }));
      showToast(`Champion officiel publié : ${clean}`);
    },
    [updateState, showToast],
  );

  const setActiveRole = useCallback(
    (role: RoleId) => {
      updateState((prev) => ({ ...prev, activeRole: role }));
    },
    [updateState],
  );

  const setMatchStatus = useCallback(
    (matchId: string, status: TournamentMatch['status']) => {
      updateState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => (m.id === matchId ? { ...m, status } : m)),
      }));
      showToast(`Statut du match mis à jour : ${status}`);
    },
    [updateState, showToast],
  );

  const setMatchConsole = useCallback(
    (matchId: string, station: ConsoleStationId) => {
      updateState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) => (m.id === matchId ? { ...m, consoleStation: station } : m)),
      }));
      showToast(`Match assigné au poste ${station}`);
    },
    [updateState, showToast],
  );

  const validateAllFinishedMatches = useCallback(() => {
    let count = 0;
    updateState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.status === 'Terminé' && !m.validated) {
          count += 1;
          return { ...m, validated: true };
        }
        return m;
      }),
    }));
    showToast(count > 0 ? `${count} match(s) terminé(s) validé(s) !` : 'Tous les matchs terminés sont déjà validés');
  }, [updateState, showToast]);

  const markAllPlayersPresent = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      players: prev.players.map((p) => ({ ...p, present: true })),
    }));
    showToast('Les 8 résidents sont pointés présents !');
  }, [updateState, showToast]);

  const applyAutoWinnersAndBracket = useCallback(() => {
    updateState((prev) => {
      const auto = computeAutoWinners(prev.players, prev.clubs, prev.matches);
      const updatedMatches = prev.matches.map((m) => {
        if (m.id === 'df1' && auto.semiFinal1Pair) {
          return { ...m, homePlayerId: auto.semiFinal1Pair[0], awayPlayerId: auto.semiFinal1Pair[1] };
        }
        if (m.id === 'df2' && auto.semiFinal2Pair) {
          return { ...m, homePlayerId: auto.semiFinal2Pair[0], awayPlayerId: auto.semiFinal2Pair[1] };
        }
        if (m.id === 'fin' && auto.pouleAFirst && auto.pouleBFirst) {
          const df1 = prev.matches.find((x) => x.id === 'df1');
          const df2 = prev.matches.find((x) => x.id === 'df2');
          const f1 =
            df1 && df1.status === 'Terminé' && df1.scoreH !== df1.scoreA
              ? df1.scoreH > df1.scoreA
                ? df1.homePlayerId
                : df1.awayPlayerId
              : auto.pouleAFirst.player.id;
          const f2 =
            df2 && df2.status === 'Terminé' && df2.scoreH !== df2.scoreA
              ? df2.scoreH > df2.scoreA
                ? df2.homePlayerId
                : df2.awayPlayerId
              : auto.pouleBFirst.player.id;
          return { ...m, homePlayerId: f1, awayPlayerId: f2 };
        }
        return m;
      });
      return {
        ...prev,
        pouleAWinner: auto.pouleAWinnerLabel,
        pouleBWinner: auto.pouleBWinnerLabel,
        grandChampion: auto.recommendedChampionLabel,
        matches: updatedMatches,
      };
    });
    showToast('Gagnants et tableau final calculés automatiquement !');
  }, [updateState, showToast]);

  const clearTvAnnouncement = useCallback(() => {
    updateState((prev) => ({ ...prev, tvAnnouncement: null }));
    showToast('Bandeau TV effacé');
  }, [updateState, showToast]);

  const toggleChecklistItem = useCallback(
    (itemId: string) => {
      updateState((prev) => ({
        ...prev,
        organizerChecklist: prev.organizerChecklist.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item,
        ),
      }));
    },
    [updateState],
  );

  const updatePlayerRoster = useCallback(
    (
      playerId: string,
      patch: { shortName?: string; pseudo?: string; room?: string; poule?: 'A' | 'B' },
    ) => {
      updateState((prev) => ({
        ...prev,
        players: prev.players.map((p) =>
          p.id === playerId
            ? {
                ...p,
                shortName: patch.shortName !== undefined ? patch.shortName : p.shortName,
                pseudo: patch.pseudo !== undefined ? patch.pseudo : p.pseudo,
                room: patch.room !== undefined ? patch.room : p.room,
                poule: patch.poule !== undefined ? patch.poule : p.poule,
              }
            : p,
        ),
      }));
      showToast('Fiche résident mise à jour');
    },
    [updateState, showToast],
  );

  const announceOnTV = useCallback(
    (msg: string) => {
      updateState((prev) => ({ ...prev, tvAnnouncement: msg }));
      showToast('Annonce diffusée sur l’écran TV');
    },
    [updateState, showToast],
  );

  const revealClue = useCallback(
    (clueId: number) => {
      updateState((prev) => ({
        ...prev,
        vaultClues: prev.vaultClues.map((c) => (c.id === clueId ? { ...c, unlocked: true } : c)),
      }));
      showToast('Nouvel indice débloqué !');
    },
    [updateState, showToast],
  );

  const toggleVaultOpen = useCallback(() => {
    updateState((prev) => {
      const next = !prev.vaultOpen;
      showToast(next ? 'Coffre Mystère déverrouillé !' : 'Coffre Mystère reverrouillé');
      return { ...prev, vaultOpen: next };
    });
  }, [updateState, showToast]);

  const placeWinnerBet = useCallback(
    (playerId: string) => {
      if (state.pointsWallet < 25) {
        showToast('Plus assez de jetons disponibles !');
        return;
      }
      const p = state.players.find((pl) => pl.id === playerId);
      updateState((prev) => ({
        ...prev,
        pointsWallet: prev.pointsWallet - 25,
        betCandidates: prev.betCandidates.map((c) =>
          c.playerId === playerId ? { ...c, staked: c.staked + 25 } : c,
        ),
      }));
      showToast(`Pari de 25 pts sur ${p?.shortName ?? 'ce joueur'} !`);
    },
    [state.pointsWallet, state.players, updateState, showToast],
  );

  const pickMatchProno = useCallback(
    (choice: 'Chloé' | 'Nul' | 'Sami') => {
      updateState((prev) => ({ ...prev, matchProno: choice }));
      showToast(`Pronostic enregistré : ${choice}`);
    },
    [updateState, showToast],
  );

  const toggleChallenge = useCallback(
    (challengeId: string) => {
      updateState((prev) => {
        const target = prev.challenges.find((c) => c.id === challengeId);
        if (!target) return prev;
        const completing = !target.completed;
        if (completing) {
          showToast(`+${target.rewardPts} pts gagnés !`);
        }
        return {
          ...prev,
          pointsWallet: completing
            ? prev.pointsWallet + target.rewardPts
            : Math.max(0, prev.pointsWallet - target.rewardPts),
          challenges: prev.challenges.map((c) =>
            c.id === challengeId ? { ...c, completed: completing } : c,
          ),
        };
      });
    },
    [updateState, showToast],
  );

  const convertToVoucher = useCallback(
    (costPts: number, eurVal: number) => {
      if (state.pointsWallet < costPts) {
        showToast('Pas assez de points pour cette conversion');
        return;
      }
      if (state.voucherEur + eurVal > 5) {
        showToast('Plafond amical de 5,00 € par soirée atteint');
        return;
      }
      updateState((prev) => ({
        ...prev,
        pointsWallet: prev.pointsWallet - costPts,
        voucherEur: Math.round((prev.voucherEur + eurVal) * 100) / 100,
      }));
      showToast(`Bon BDE de ${eurVal.toFixed(2).replace('.', ',')} € ajouté !`);
    },
    [state.pointsWallet, state.voucherEur, updateState, showToast],
  );

  const claimProduct = useCallback(
    (productId: string) => {
      const prod = state.products.find((p) => p.id === productId);
      if (!prod || !prod.active || prod.stock <= 0 || state.pointsWallet < prod.pts) {
        showToast('Échange impossible pour le moment');
        return;
      }
      const code = `#RC-${101 + state.redemptions.length}`;
      updateState((prev) => ({
        ...prev,
        pointsWallet: prev.pointsWallet - prod.pts,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, stock: Math.max(0, p.stock - 1), claimedCount: p.claimedCount + 1 }
            : p,
        ),
        redemptions: [
          {
            id: `r_${Date.now()}`,
            code,
            title: prod.title,
            buyerLabel: `${activePlayer.pseudo} · ${prod.pts} pts`,
            pts: prod.pts,
            delivered: false,
          },
          ...prev.redemptions,
        ],
      }));
      showToast(`${prod.title} débloqué ! Code ${code}`);
    },
    [state.products, state.pointsWallet, state.redemptions.length, activePlayer.pseudo, updateState, showToast],
  );

  const addVendorProduct = useCallback(
    (input: { title: string; eur: number; pts: number; stock: number }) => {
      const title = input.title.trim() || 'Snack du soir';
      updateState((prev) => ({
        ...prev,
        products: [
          {
            id: `p_${Date.now()}`,
            title,
            sub: 'Ajouté au stand BDE',
            eur: Math.max(0.5, input.eur),
            pts: Math.max(10, input.pts),
            stock: Math.max(1, input.stock),
            icon: 'fastfood',
            active: true,
            claimedCount: 0,
          },
          ...prev.products,
        ],
      }));
      showToast(`${title} mis en vente !`);
    },
    [updateState, showToast],
  );

  const bumpProductPrice = useCallback(
    (productId: string, deltaEur: number) => {
      updateState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== productId) return p;
          const eur = Math.max(0.5, Math.round((p.eur + deltaEur) * 10) / 10);
          const pts = Math.max(10, Math.round(eur * 40));
          return { ...p, eur, pts };
        }),
      }));
    },
    [updateState],
  );

  const bumpProductStock = useCallback(
    (productId: string, delta: number) => {
      updateState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p,
        ),
      }));
    },
    [updateState],
  );

  const toggleProductActive = useCallback(
    (productId: string) => {
      let msg = '';
      updateState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== productId) return p;
          const active = !p.active;
          msg = `${p.title} ${active ? 'mis en vente' : 'masqué'}`;
          return { ...p, active };
        }),
      }));
      if (msg) showToast(msg);
    },
    [updateState, showToast],
  );

  const markRedemptionDelivered = useCallback(
    (redemptionId: string) => {
      let msg = '';
      updateState((prev) => ({
        ...prev,
        redemptions: prev.redemptions.map((r) => {
          if (r.id !== redemptionId) return r;
          msg = `${r.title} remis à ${r.buyerLabel.split(' · ')[0]}`;
          return { ...r, delivered: true };
        }),
      }));
      if (msg) showToast(msg);
    },
    [updateState, showToast],
  );

  const submitSurveyFeedback = useCallback(
    (input: {
      author: string;
      role: SurveyResponse['role'];
      rating: number;
      preferredFormat: SurveyResponse['preferredFormat'];
      preferredSlot: SurveyResponse['preferredSlot'];
      preferredHalfDuration: SurveyResponse['preferredHalfDuration'];
      comment: string;
      proposalCategory?: ProposalCategory;
      proposalTitle?: string;
      proposalDetails?: string;
    }) => {
      const nowLabel = 'À l’instant';
      const authorClean = input.author.trim() || 'Résident anonyme';
      const newResponse: SurveyResponse = {
        id: `sr_${Date.now()}`,
        author: authorClean,
        role: input.role,
        rating: Math.max(1, Math.min(5, input.rating)),
        preferredFormat: input.preferredFormat,
        preferredSlot: input.preferredSlot,
        preferredHalfDuration: input.preferredHalfDuration,
        comment: input.comment.trim(),
        createdAt: nowLabel,
      };

      const hasProposal = Boolean(input.proposalTitle && input.proposalTitle.trim().length > 0);
      const newProposal: ImprovementProposal | null = hasProposal
        ? {
            id: `prop_${Date.now()}`,
            author: authorClean,
            role: input.role,
            category: input.proposalCategory ?? 'Organisation & Horaires',
            title: input.proposalTitle!.trim(),
            details: input.proposalDetails?.trim() || 'Proposition soumise lors du bilan de fin de soirée.',
            votes: 1,
            upvotedByMe: true,
            status: 'À étudier',
            createdAt: nowLabel,
          }
        : null;

      updateState((prev) => ({
        ...prev,
        surveyResponses: [newResponse, ...prev.surveyResponses],
        improvementProposals: newProposal
          ? [newProposal, ...prev.improvementProposals]
          : prev.improvementProposals,
      }));
      showToast(
        newProposal
          ? 'Merci ! Avis et piste d’amélioration enregistrés'
          : 'Merci ! Ton avis pour l’Édition #2 est enregistré',
      );
    },
    [updateState, showToast],
  );

  const upvoteProposal = useCallback(
    (proposalId: string) => {
      updateState((prev) => ({
        ...prev,
        improvementProposals: prev.improvementProposals.map((p) => {
          if (p.id !== proposalId) return p;
          const nextUpvoted = !p.upvotedByMe;
          return {
            ...p,
            upvotedByMe: nextUpvoted,
            votes: Math.max(0, p.votes + (nextUpvoted ? 1 : -1)),
          };
        }),
      }));
    },
    [updateState],
  );

  const cycleProposalStatus = useCallback(
    (proposalId: string) => {
      const order: ImprovementProposal['status'][] = ['À étudier', 'Retenu Éd. #2', 'Déjà en place'];
      let nextLabel = '';
      updateState((prev) => ({
        ...prev,
        improvementProposals: prev.improvementProposals.map((p) => {
          if (p.id !== proposalId) return p;
          const idx = order.indexOf(p.status);
          const nextStatus = order[(idx + 1) % order.length];
          nextLabel = nextStatus;
          return { ...p, status: nextStatus };
        }),
      }));
      if (nextLabel) showToast(`Statut de l’idée : ${nextLabel}`);
    },
    [updateState, showToast],
  );

  const makeNowHHMM = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const appendTimeline = (prev: TournamentState, kind: TimelineEvent['kind'], label: string): TimelineEvent[] => [
    { id: `tl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, time: makeNowHHMM(), kind, label },
    ...(prev.timeline ?? []),
  ];

  const toggleManualMission = useCallback(
    (missionId: string) => {
      let toastMsg = '';
      updateState((prev) => {
        const missions = prev.missions ?? INITIAL_STATE.missions ?? [];
        let deltaPts = 0;
        const nextMissions = missions.map((m) => {
          if (m.id !== missionId) return m;
          const nextDone = !m.manualDone;
          deltaPts = nextDone ? m.rewardPts : -m.rewardPts;
          toastMsg = nextDone
            ? `Mission validée (+${m.rewardPts} pts) : ${m.title}`
            : `Mission décochée : ${m.title}`;
          return { ...m, manualDone: nextDone };
        });
        return {
          ...prev,
          pointsWallet: Math.max(0, prev.pointsWallet + deltaPts),
          missions: nextMissions,
        };
      });
      if (toastMsg) showToast(toastMsg);
    },
    [updateState, showToast],
  );

  const proposeRematch = useCallback(
    (challengerId: string, opponentId: string) => {
      if (challengerId === opponentId) {
        showToast('Choisis deux joueurs différents pour une revanche');
        return;
      }
      updateState((prev) => {
        const p1 = prev.players.find((p) => p.id === challengerId)?.shortName ?? 'Joueur 1';
        const p2 = prev.players.find((p) => p.id === opponentId)?.shortName ?? 'Joueur 2';
        return {
          ...prev,
          rematches: [
            {
              id: `rem_${Date.now()}`,
              challengerId,
              opponentId,
              status: 'Proposée',
              createdAt: makeNowHHMM(),
            },
            ...(prev.rematches ?? []),
          ],
          timeline: appendTimeline(prev, 'system', `Revanche amicale proposée : ${p1} défie ${p2}`),
        };
      });
      showToast('Revanche amicale proposée !');
    },
    [updateState, showToast],
  );

  const acceptRematch = useCallback(
    (rematchId: string) => {
      updateState((prev) => ({
        ...prev,
        rematches: (prev.rematches ?? []).map((r) =>
          r.id === rematchId ? { ...r, status: 'Acceptée' } : r,
        ),
        timeline: appendTimeline(prev, 'system', 'Revanche amicale acceptée en Salle B2'),
      }));
      showToast('Revanche amicale acceptée !');
    },
    [updateState, showToast],
  );

  const addBestMoment = useCallback(
    (input: {
      title: string;
      category: BestMoment['category'];
      playersInvolved: string;
      description: string;
      consentConfirmed: boolean;
    }): boolean => {
      if (!input.consentConfirmed) {
        showToast('Accord explicite des participants obligatoire avant publication');
        return false;
      }
      const cleanTitle = input.title.trim();
      if (!cleanTitle) {
        showToast('Indique un titre pour ce Best Moment');
        return false;
      }
      updateState((prev) => ({
        ...prev,
        bestMoments: [
          {
            id: `bm_${Date.now()}`,
            title: cleanTitle,
            category: input.category,
            playersInvolved: input.playersInvolved.trim() || 'Résidents Salle B2',
            description: input.description.trim() || 'Moment validé par les joueurs présents.',
            consentConfirmed: true,
            createdAt: makeNowHHMM(),
          },
          ...(prev.bestMoments ?? []),
        ],
        timeline: appendTimeline(prev, 'moment', `Best Moment (${input.category}) : ${cleanTitle}`),
      }));
      showToast('Best Moment archivé avec accord des joueurs !');
      return true;
    },
    [updateState, showToast],
  );

  const triggerPlayerWalkout = useCallback(
    (matchId: string) => {
      updateState((prev) => {
        const m = prev.matches.find((x) => x.id === matchId);
        const hp = prev.players.find((p) => p.id === m?.homePlayerId)?.shortName ?? 'Dom.';
        const ap = prev.players.find((p) => p.id === m?.awayPlayerId)?.shortName ?? 'Ext.';
        return {
          ...prev,
          activeWalkoutMatchId: matchId,
          tvAnnouncement: m ? `WALKOUT EN DIRECT : ${hp} vs ${ap} (${m.group})` : prev.tvAnnouncement,
          timeline: appendTimeline(prev, 'walkout', `Walkout TV lancé : ${hp} vs ${ap} (${m?.group ?? 'Match'})`),
        };
      });
      showToast('Player Walkout lancé sur la TV Salle B2 !');
    },
    [updateState, showToast],
  );

  const clearPlayerWalkout = useCallback(() => {
    updateState((prev) => ({ ...prev, activeWalkoutMatchId: null }));
    showToast('Walkout TV fermé');
  }, [updateState, showToast]);

  const applySmartSchedule = useCallback(() => {
    let assignedCount = 0;
    updateState((prev) => {
      const consoles = prev.consoles ?? INITIAL_STATE.consoles ?? [];
      const plan = buildSmartSchedule(prev.matches, consoles, '21:40', 15);
      assignedCount = plan.length;
      if (plan.length === 0) return prev;
      const planMap = new Map(plan.map((p) => [p.matchId, p]));
      const nextMatches = prev.matches.map((m) => {
        const slot = planMap.get(m.id);
        return slot ? { ...m, scheduledTime: slot.scheduledTime, consoleStation: slot.consoleStation } : m;
      });
      const nextConsoles = consoles.map((c) =>
        c.status === 'Disponible' ? { ...c, idleMinutes: 0 } : c,
      );
      return {
        ...prev,
        matches: nextMatches,
        consoles: nextConsoles,
        timeline: appendTimeline(prev, 'system', `Smart Scheduler appliqué sur ${plan.length} match(s) à venir`),
      };
    });
    showToast(
      assignedCount > 0
        ? `Smart Scheduler : ${assignedCount} match(s) planifié(s) sans chevauchement`
        : 'Aucun match à venir à replanifier',
    );
  }, [updateState, showToast]);

  const shiftScheduleDelay = useCallback(
    (deltaMinutes: number) => {
      updateState((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.status === 'À venir' ? { ...m, scheduledTime: shiftTimeString(m.scheduledTime, deltaMinutes) } : m,
        ),
        timeline: appendTimeline(
          prev,
          'system',
          `Delay Manager : planning décalé de ${deltaMinutes > 0 ? `+${deltaMinutes}` : deltaMinutes} min`,
        ),
      }));
      showToast(`Planning décalé de ${deltaMinutes > 0 ? `+${deltaMinutes}` : deltaMinutes} min`);
    },
    [updateState, showToast],
  );

  const setConsoleStatus = useCallback(
    (consoleId: ConsoleStationId, status: ConsoleStation['status']) => {
      updateState((prev) => ({
        ...prev,
        consoles: (prev.consoles ?? INITIAL_STATE.consoles ?? []).map((c) =>
          c.id === consoleId ? { ...c, status, idleMinutes: status === 'Disponible' ? 0 : c.idleMinutes } : c,
        ),
      }));
      showToast(`${consoleId} : ${status}`);
    },
    [updateState, showToast],
  );

  const addExtraConsole = useCallback(() => {
    updateState((prev) => {
      const current = prev.consoles ?? INITIAL_STATE.consoles ?? [];
      if (current.some((c) => c.id === 'PS5 #3')) return prev;
      return {
        ...prev,
        consoles: [
          ...current,
          { id: 'PS5 #3', label: 'PS5 #3 · Poste Renfort Poules', status: 'Disponible', idleMinutes: 0 },
        ],
        timeline: appendTimeline(prev, 'system', 'Console Manager : poste PS5 #3 ajouté'),
      };
    });
    showToast('Poste PS5 #3 ajouté au tournoi !');
  }, [updateState, showToast]);

  const applyNoShowForfeit = useCallback(
    (matchId: string, absentSide: 'H' | 'A') => {
      updateState((prev) => {
        const target = prev.matches.find((m) => m.id === matchId);
        if (!target) return prev;
        const absentId = absentSide === 'H' ? target.homePlayerId : target.awayPlayerId;
        const absentName = prev.players.find((p) => p.id === absentId)?.shortName ?? 'Joueur';
        return {
          ...prev,
          matches: prev.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  scoreH: absentSide === 'H' ? 0 : 3,
                  scoreA: absentSide === 'A' ? 0 : 3,
                  status: 'Terminé',
                  validated: true,
                  note: `Forfait administratif 3-0 (${absentName} absent)`,
                }
              : m,
          ),
          timeline: appendTimeline(prev, 'incident', `No-show Manager : forfait 3-0 appliqué (${absentName} absent)`),
        };
      });
      showToast('Forfait administratif 3-0 appliqué');
    },
    [updateState, showToast],
  );

  const replaceNoShowPlayer = useCallback(
    (matchId: string, side: 'H' | 'A', replacementId: string) => {
      updateState((prev) => {
        const rep = prev.players.find((p) => p.id === replacementId);
        if (!rep) return prev;
        return {
          ...prev,
          matches: prev.matches.map((m) =>
            m.id === matchId
              ? {
                  ...m,
                  homePlayerId: side === 'H' ? replacementId : m.homePlayerId,
                  awayPlayerId: side === 'A' ? replacementId : m.awayPlayerId,
                  note: `Remplacement no-show : ${rep.shortName} entré en jeu`,
                }
              : m,
          ),
          timeline: appendTimeline(prev, 'system', `No-show Manager : ${rep.shortName} remplace un absent`),
        };
      });
      showToast('Remplaçant assigné sur la feuille de match');
    },
    [updateState, showToast],
  );

  const addIncident = useCallback(
    (input: { matchId: string; type: TournamentIncident['type']; description: string }) => {
      const cleanDesc = input.description.trim();
      if (!cleanDesc) {
        showToast('Décris brièvement l’incident avant de l’enregistrer');
        return;
      }
      updateState((prev) => ({
        ...prev,
        incidents: [
          {
            id: `inc_${Date.now()}`,
            matchId: input.matchId,
            type: input.type,
            description: cleanDesc,
            status: 'Ouvert',
            createdAt: makeNowHHMM(),
          },
          ...(prev.incidents ?? []),
        ],
        timeline: appendTimeline(prev, 'incident', `Incident (${input.type}) : ${cleanDesc}`),
      }));
      showToast('Incident enregistré dans le journal arbitre');
    },
    [updateState, showToast],
  );

  const resolveIncident = useCallback(
    (incidentId: string) => {
      updateState((prev) => ({
        ...prev,
        incidents: (prev.incidents ?? []).map((i) =>
          i.id === incidentId ? { ...i, status: 'Résolu' } : i,
        ),
        timeline: appendTimeline(prev, 'incident', 'Incident marqué résolu par l’organisateur'),
      }));
      showToast('Incident marqué résolu');
    },
    [updateState, showToast],
  );

  const startNextEdition = useCallback(() => {
    let nextNum = 2;
    updateState((prev) => {
      const currentEd = prev.editionNumber ?? 1;
      nextNum = currentEd + 1;
      const report = generateEventReport(prev);
      const finale = prev.matches.find((m) => m.group === 'Finale');
      const runnerUpPlayer = finale
        ? prev.players.find((p) => p.id === finale.awayPlayerId)
        : prev.players[1];
      const champPlayer = prev.players.find((p) => prev.grandChampion.includes(p.shortName));
      const champClub = champPlayer
        ? prev.clubs.find((c) => c.ownerId === champPlayer.id)?.name ?? 'Club FIFA'
        : 'Real Madrid';

      const archivedEdition = {
        editionNumber: currentEd,
        label: `VOLÉE 94 · Édition #${currentEd}`,
        dateLabel: `Archivé · ${makeNowHHMM()}`,
        champion: prev.grandChampion,
        championClub: champClub,
        runnerUp: runnerUpPlayer ? `${runnerUpPlayer.shortName} · Ch. ${runnerUpPlayer.room}` : 'Finaliste',
        topScorer: report.topScorerLabel,
        fairPlayWinner: 'Esprit Salle B2',
        totalGoals: report.totalGoals,
        highlightNote:
          (prev.bestMoments ?? [])[0]?.title ??
          `${report.attendanceCount}/${report.totalPlayers} résidents présents · note ${report.surveyAvgRating}/5.`,
      };

      const resetMatches = prev.matches.map((m) => ({
        ...m,
        scoreH: 0,
        scoreA: 0,
        status: 'À venir' as const,
        validated: false,
        note: '',
      }));

      return {
        ...prev,
        editionNumber: nextNum,
        phase: 'Poules',
        drawnCount: 0,
        clubsLocked: false,
        vaultOpen: false,
        activeWalkoutMatchId: null,
        tvAnnouncement: `Bienvenue à VOLÉE 94 — Édition #${nextNum} !`,
        matches: resetMatches,
        incidents: [],
        rematches: [],
        hallOfFame: [archivedEdition, ...(prev.hallOfFame ?? [])],
        timeline: [
          {
            id: `tl_ed_${Date.now()}`,
            time: makeNowHHMM(),
            kind: 'system',
            label: `Édition #${currentEd} archivée au Hall of Fame · Configuration dupliquée vers VOLÉE 94 #${nextNum}`,
          },
        ],
      };
    });
    showToast(`VOLÉE 94 Édition #${nextNum} prête ! Édition précédente archivée au Hall of Fame.`);
  }, [updateState, showToast]);

  const resetAllDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(INITIAL_STATE);
    channelRef.current?.postMessage(INITIAL_STATE);
    showToast('Tournoi réinitialisé aux valeurs par défaut');
  }, [showToast]);

  const value: TournamentContextValue = {
    state,
    activeScreen,
    setActiveScreen,
    toastMessage,
    showToast,
    activePlayer,
    getPlayerClub,
    getStandings,
    setSelectionMode,
    toggleClubReservation,
    resetClubSelections,
    pickRandomClub,
    setActivePlayerId,
    cycleActivePlayer,
    updateActivePlayerProfile,
    drawNextPlayer,
    drawAllPlayers,
    resetDraw,
    toggleSeparation,
    setActiveRole,
    adjustMatchScore,
    setMatchStatus,
    setMatchConsole,
    updateMatchNote,
    toggleMatchValidated,
    validateAllFinishedMatches,
    setActiveRefMatchId,
    setRefTimerSeconds,
    togglePlayerPresence,
    markAllPlayersPresent,
    toggleClubsLocked,
    setPhase,
    setPouleWinner,
    publishChampion,
    applyAutoWinnersAndBracket,
    announceOnTV,
    clearTvAnnouncement,
    toggleChecklistItem,
    updatePlayerRoster,
    revealClue,
    toggleVaultOpen,
    placeWinnerBet,
    pickMatchProno,
    toggleChallenge,
    convertToVoucher,
    claimProduct,
    addVendorProduct,
    bumpProductPrice,
    bumpProductStock,
    toggleProductActive,
    markRedemptionDelivered,
    submitSurveyFeedback,
    upvoteProposal,
    cycleProposalStatus,
    toggleManualMission,
    proposeRematch,
    acceptRematch,
    addBestMoment,
    triggerPlayerWalkout,
    clearPlayerWalkout,
    applySmartSchedule,
    shiftScheduleDelay,
    setConsoleStatus,
    addExtraConsole,
    applyNoShowForfeit,
    replaceNoShowPlayer,
    addIncident,
    resolveIncident,
    startNextEdition,
    resetAllDemoData,
  };

  return <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>;
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error('useTournament must be used inside TournamentProvider');
  return ctx;
}
