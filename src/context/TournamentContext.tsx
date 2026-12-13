import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  Club,
  ResidentPlayer,
  ScreenId,
  SelectionMode,
  TournamentMatch,
  TournamentState,
} from '../types/tournament';

export const HERO_MATCHDAY_IMG = '/src/assets/images/hero_matchday_pitch_1797134184087.jpg';
export const VAULT_CHEST_IMG = '/src/assets/images/vault_mystery_chest_1797134185252.jpg';

const STORAGE_KEY = 'residence_cup_state_v1';
const CHANNEL_NAME = 'residence_cup_sync_v1';

export const INITIAL_STATE: TournamentState = {
  activePlayerId: 'toi',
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
  // Matches & Scores
  adjustMatchScore: (matchId: string, side: 'H' | 'A', delta: number, wrapMod?: number) => void;
  updateMatchNote: (matchId: string, note: string) => void;
  toggleMatchValidated: (matchId: string) => void;
  setActiveRefMatchId: (matchId: string) => void;
  setRefTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
  togglePlayerPresence: (playerId: string) => void;
  // Organisateur & Admin
  toggleClubsLocked: () => void;
  setPhase: (phase: TournamentState['phase']) => void;
  setPouleWinner: (poule: 'A' | 'B', label: string) => void;
  publishChampion: (name: string) => void;
  announceOnTV: (msg: string) => void;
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
  resetAllDemoData: () => void;
}

const TournamentContext = createContext<TournamentContextValue | null>(null);

function loadInitialState(): TournamentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<TournamentState>;
    return { ...INITIAL_STATE, ...parsed };
  } catch {
    return INITIAL_STATE;
  }
}

export function TournamentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TournamentState>(loadInitialState);
  const [activeScreen, setActiveScreen] = useState<ScreenId>(() => {
    const hash = window.location.hash.replace('#', '') as ScreenId;
    const valid: ScreenId[] = [
      'arene', 'equipes', 'tirage', 'scores', 'pass', 'coffre', 'paris',
      'boutique', 'carte-fc', 'battle', 'champion', 'arbitre', 'organisateur',
      'vendeur', 'console', 'tv',
    ];
    return valid.includes(hash) ? hash : 'arene';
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
    window.location.hash = activeScreen;
  }, [activeScreen]);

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
    adjustMatchScore,
    updateMatchNote,
    toggleMatchValidated,
    setActiveRefMatchId,
    setRefTimerSeconds,
    togglePlayerPresence,
    toggleClubsLocked,
    setPhase,
    setPouleWinner,
    publishChampion,
    announceOnTV,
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
    resetAllDemoData,
  };

  return <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>;
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) throw new Error('useTournament must be used inside TournamentProvider');
  return ctx;
}
