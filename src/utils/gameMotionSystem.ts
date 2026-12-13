import type { Club, ResidentPlayer } from '../types/tournament';

export type PrototypeStage =
  | 'entry'
  | 'register'
  | 'identity'
  | 'team-select'
  | 'cinematic-cut'
  | 'opponent-reveal';

export const PROTOTYPE_STAGE_ORDER: readonly PrototypeStage[] = [
  'entry',
  'register',
  'identity',
  'team-select',
  'cinematic-cut',
  'opponent-reveal',
];

export const STAGE_META: Record<
  PrototypeStage,
  { index: string; shortLabel: string; title: string }
> = {
  entry: { index: '01', shortLabel: 'Entrée', title: 'Coup d’envoi Ivry 94' },
  register: { index: '02', shortLabel: 'Inscription', title: 'Vestiaire & Profil' },
  identity: { index: '03', shortLabel: 'Identité', title: 'Révélation Carte & Pass' },
  'team-select': { index: '04', shortLabel: 'Équipe', title: 'Sélection du Club' },
  'cinematic-cut': { index: '05', shortLabel: 'Match Cut', title: 'Transition Broadcast' },
  'opponent-reveal': { index: '06', shortLabel: 'Face-à-Face', title: 'Révélation Adversaire' },
};

/**
 * Named Football Motion Physics Curves (inspired by BUCK Trajectory & Studio Gundar Rush)
 */
export const MOTION_CURVES = {
  /** Explosive strike acceleration with crisp settle (<= 180ms micro-interactions) */
  STRIKE: [0.12, 0.92, 0.24, 1] as const,
  /** Curved long-pass entrance for full panels & cards */
  TRAJECTORY: [0.22, 1, 0.36, 1] as const,
  /** Sharp blade wipe for broadcast match cuts */
  MATCH_CUT: [0.76, 0, 0.24, 1] as const,
} as const;

export const MOTION_TIMINGS = {
  micro: 0.16,
  panel: 0.34,
  stagger: 0.045,
  cinematicMs: 1550,
  reducedCinematicMs: 220,
} as const;

export function getNextStage(current: PrototypeStage): PrototypeStage {
  const idx = PROTOTYPE_STAGE_ORDER.indexOf(current);
  if (idx < 0 || idx >= PROTOTYPE_STAGE_ORDER.length - 1) return current;
  return PROTOTYPE_STAGE_ORDER[idx + 1];
}

export function getPrevStage(current: PrototypeStage): PrototypeStage {
  const idx = PROTOTYPE_STAGE_ORDER.indexOf(current);
  if (idx <= 0) return 'entry';
  // Skip automatic cinematic-cut when stepping backwards from opponent-reveal
  if (current === 'opponent-reveal') return 'team-select';
  return PROTOTYPE_STAGE_ORDER[idx - 1];
}

export interface RegistrationValidationResult {
  valid: boolean;
  errors: {
    pseudo?: string;
    room?: string;
  };
}

export function validateRegistrationInput(input: {
  pseudo: string;
  room: string;
}): RegistrationValidationResult {
  const errors: RegistrationValidationResult['errors'] = {};
  const cleanPseudo = input.pseudo.trim();
  const cleanRoom = input.room.trim();

  if (cleanPseudo.length < 2) {
    errors.pseudo = 'Saisis un pseudo d’au moins 2 caractères.';
  } else if (cleanPseudo.length > 18) {
    errors.pseudo = '18 caractères maximum pour la carte joueur.';
  }

  if (!/^[A-Za-z0-9-]{2,6}$/.test(cleanRoom)) {
    errors.room = 'Indique ton numéro de chambre (ex. 204 ou B12).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildIvryPassCode(room: string, poule: 'A' | 'B'): string {
  const cleanRoom = room.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || '000';
  return `IVRY94-${poule}-${cleanRoom}`;
}

export interface MatchedOpponent {
  player: ResidentPlayer;
  club: Club;
  kickoffTime: string;
  station: 'PS5 #1' | 'PS5 #2';
  attDelta: number;
  midDelta: number;
  defDelta: number;
}

/**
 * Deterministically pairs the registered player & club against a credible tournament rival
 * (never the same player, never the same club).
 */
export function matchOpponentForClub(
  activePlayerId: string,
  selectedClubId: string,
  players: ResidentPlayer[],
  clubs: Club[],
): MatchedOpponent {
  const playerClub = clubs.find((c) => c.id === selectedClubId) ?? clubs[0];
  const candidates = players.filter((p) => p.id !== activePlayerId);

  // Prefer a rival from the same poule if available, otherwise first rival
  const activePlayer = players.find((p) => p.id === activePlayerId);
  const samePoule = candidates.filter((p) => p.poule === activePlayer?.poule);
  const pool = samePoule.length > 0 ? samePoule : candidates;

  // Pick rival deterministically based on selectedClubId char sum
  let hash = 0;
  for (let i = 0; i < selectedClubId.length; i += 1) {
    hash = (hash + selectedClubId.charCodeAt(i)) % pool.length;
  }
  const rival = pool[hash] ?? candidates[0] ?? players[0];

  let rivalClub = clubs.find((c) => c.ownerId === rival.id && c.id !== selectedClubId);
  if (!rivalClub) {
    rivalClub = clubs.find((c) => c.id !== selectedClubId) ?? clubs[0];
  }

  return {
    player: rival,
    club: rivalClub,
    kickoffTime: '20:45',
    station: 'PS5 #1',
    attDelta: playerClub.att - rivalClub.att,
    midDelta: playerClub.mid - rivalClub.mid,
    defDelta: playerClub.def - rivalClub.def,
  };
}
