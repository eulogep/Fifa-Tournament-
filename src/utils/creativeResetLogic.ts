import type { TournamentMatch } from '../types/tournament';

export type EvolutionTier = 'En attente de match' | 'Titulaire' | 'En forme' | 'Homme du tournoi';

export interface ObservedPlayerStats {
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
  hasPlayed: boolean;
  evolutionTier: EvolutionTier;
}

/**
 * Computes strictly REAL observed match performance for a participant.
 * Never fabricates statistics: only counts matches whose status is
 * 'Terminé' or 'En direct'.
 */
export function computeObservedPlayerStats(
  playerId: string,
  matches: TournamentMatch[],
): ObservedPlayerStats {
  let matchesPlayed = 0;
  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;

  for (const m of matches) {
    if (m.status === 'À venir') continue;
    const isHome = m.homePlayerId === playerId;
    const isAway = m.awayPlayerId === playerId;
    if (!isHome && !isAway) continue;

    matchesPlayed += 1;
    const gf = isHome ? m.scoreH : m.scoreA;
    const ga = isHome ? m.scoreA : m.scoreH;
    goalsFor += gf;
    goalsAgainst += ga;

    if (gf > ga) wins += 1;
    else if (gf === ga) draws += 1;
    else losses += 1;
  }

  const goalDiff = goalsFor - goalsAgainst;
  const points = wins * 3 + draws;

  let evolutionTier: EvolutionTier = 'En attente de match';
  if (matchesPlayed > 0) {
    if (wins >= 2 || (wins >= 1 && goalDiff >= 2)) {
      evolutionTier = 'Homme du tournoi';
    } else if (wins >= 1) {
      evolutionTier = 'En forme';
    } else {
      evolutionTier = 'Titulaire';
    }
  }

  return {
    matchesPlayed,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    goalDiff,
    points,
    hasPlayed: matchesPlayed > 0,
    evolutionTier,
  };
}

export interface FilterableReference {
  id: string;
  studio: string;
  project: string;
  category: string;
  summary: string;
}

export function filterReferences<T extends FilterableReference>(
  items: T[],
  category: string,
  query: string,
): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'Tous' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.studio.toLowerCase().includes(normalizedQuery) ||
      item.project.toLowerCase().includes(normalizedQuery) ||
      item.summary.toLowerCase().includes(normalizedQuery)
    );
  });
}

export interface ValidationCriterionItem {
  id: string;
  label: string;
  hypothesisTunnel: number;
  hypothesisCage: number;
  hypothesisClubHouse: number;
  baselineLegacy: number;
}

export interface ValidationProtocolSummary {
  averageTunnel: number;
  averageCage: number;
  averageClubHouse: number;
  averageLegacy: number;
  isFieldVerified: false;
  criteriaCount: number;
}

/**
 * Summarizes comparative hypothesis scores across criteria.
 * Always flags `isFieldVerified: false` so planning hypotheses are never
 * misrepresented as completed user testing data.
 */
export function summarizeValidationHypotheses(
  criteria: ValidationCriterionItem[],
): ValidationProtocolSummary {
  const count = criteria.length || 1;
  const round1 = (n: number) => Math.round((n / count) * 10) / 10;

  return {
    averageTunnel: round1(criteria.reduce((s, c) => s + c.hypothesisTunnel, 0)),
    averageCage: round1(criteria.reduce((s, c) => s + c.hypothesisCage, 0)),
    averageClubHouse: round1(criteria.reduce((s, c) => s + c.hypothesisClubHouse, 0)),
    averageLegacy: round1(criteria.reduce((s, c) => s + c.baselineLegacy, 0)),
    isFieldVerified: false,
    criteriaCount: criteria.length,
  };
}
