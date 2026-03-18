import { Artist, Song, LabelUpgrades, Genre, SongPhase } from '../types/game';

/** Genre trend scores: 1-10, updated on 7-day cycle using seeded randomness */
export function getGenreTrendScore(genre: Genre): number {
  const weekNumber = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  const genreIndex = ['Pop', 'Hip-Hop', 'R&B', 'EDM', 'Country', 'Latin', 'Rock', 'K-Pop'].indexOf(genre);
  // Seeded pseudo-random based on week + genre
  const seed = (weekNumber * 31 + genreIndex * 17) % 100;
  return Math.max(1, Math.min(10, Math.floor(seed / 10) + 1));
}

/** Returns multiplier based on genre trend score */
export function getGenreMultiplier(genre: Genre): number {
  const score = getGenreTrendScore(genre);
  if (score >= 8) return 1.5;  // Trending
  if (score >= 4) return 1.0;  // Normal
  return 0.7;                   // Fading
}

/** Returns trend status string for UI */
export function getGenreTrendStatus(genre: Genre): 'trending' | 'normal' | 'fading' {
  const score = getGenreTrendScore(genre);
  if (score >= 8) return 'trending';
  if (score >= 4) return 'normal';
  return 'fading';
}

/** Chart position bonus multiplier */
export function getChartBonus(chartPosition: number): number {
  if (chartPosition === 1) return 2.5;
  if (chartPosition <= 5) return 1.8;
  if (chartPosition <= 10) return 1.4;
  if (chartPosition <= 20) return 1.15;
  return 1.0;
}

/** Studio tier multiplier: studioLevel * 0.15 + 1.0 */
export function getStudioTierMultiplier(studioLevel: number): number {
  return studioLevel * 0.15 + 1.0;
}

/** Phase multiplier for song lifecycle */
export function getPhaseMultiplier(phase: SongPhase): number {
  switch (phase) {
    case 'hot': return 3.0;
    case 'trending': return 1.5;
    case 'legacy': return 1.25;
    case 'catalog': return 1.0;
    default: return 0;
  }
}

/**
 * Core revenue calculation.
 * Formula: artist.talent * genreMultiplier * chartBonus * studioTierMultiplier
 * Then multiplied by phase multiplier.
 */
export function calculateRevenuePerMinute(
  artist: Artist,
  song: Song,
  upgrades: LabelUpgrades
): number {
  const genreMult = getGenreMultiplier(song.genre);
  const bestPosition = getBestChartPosition(song);
  const chartMult = getChartBonus(bestPosition);
  const studioMult = getStudioTierMultiplier(upgrades.studioLevel);
  const phaseMult = getPhaseMultiplier(song.phase);

  return artist.talent * genreMult * chartMult * studioMult * phaseMult;
}

/** Get best chart position across all markets for a song */
function getBestChartPosition(song: Song): number {
  const positions = Object.values(song.chartPositions);
  if (positions.length === 0) return 100;
  return Math.min(...positions);
}

/**
 * Offline income calculation.
 * Caps at offlineCapHours, applies 80% efficiency penalty.
 */
export function calculateOfflineIncome(
  lastCollectionTime: number,
  catalog: Song[],
  offlineCapHours: number
): number {
  const now = Date.now();
  const elapsed = now - lastCollectionTime;
  const maxMs = offlineCapHours * 60 * 60 * 1000;
  const cappedElapsed = Math.min(elapsed, maxMs);
  const minutes = cappedElapsed / (60 * 1000);

  const totalRevenuePerMin = catalog.reduce((sum, song) => sum + song.revenuePerMinute, 0);
  const offlineEfficiency = 0.8;

  return totalRevenuePerMin * minutes * offlineEfficiency;
}

/**
 * Upgrade cost: baseCost * Math.pow(2.5, currentLevel)
 */
export function getUpgradeCost(room: string, currentLevel: number): number {
  const baseCosts: Record<string, number> = {
    studioLevel: 500,
    anrOfficeLevel: 800,
    marketingFloorLevel: 1200,
    managementSuiteLevel: 2000,
    distributionDealLevel: 5000,
    syncLicensingLevel: 8000,
    prestigeOfficeLevel: 20000,
  };

  const baseCost = baseCosts[room] || 1000;
  return Math.floor(baseCost * Math.pow(2.5, currentLevel));
}

/**
 * Production time in milliseconds.
 * Base: 2 hours. Reduce by 12% per studio level.
 */
export function getProductionTime(studioLevel: number): number {
  const baseMs = 2 * 60 * 60 * 1000; // 2 hours
  return Math.floor(baseMs * Math.pow(0.88, studioLevel - 1));
}

/**
 * Chart position calculation.
 * Formula: (fanBase/100000) + (talent*0.3) + (marketingLevel*5) + (prestigeTier*10) - marketCompetition
 * Result clamped between 1 and 100.
 */
export function calculateChartPosition(
  artist: Artist,
  song: Song,
  marketCompetition: number,
  marketingLevel: number,
  prestigeTier: number
): number {
  const raw = (artist.fanBase / 100000) + (artist.talent * 0.3) +
    (marketingLevel * 5) + (prestigeTier * 10) - marketCompetition;
  // Higher raw score = better position (lower number)
  const position = Math.round(100 - raw);
  return Math.max(1, Math.min(100, position));
}

/**
 * Prestige revenue multiplier.
 * Returns 1 + (prestigeTier * 0.25)
 */
export function getPrestigeMultiplier(prestigeTier: number): number {
  return 1 + (prestigeTier * 0.25);
}

/**
 * Open Call cooldown check.
 * Returns true if 4 hours have passed since lastOpenCallTime.
 */
export function isOpenCallAvailable(lastOpenCallTime: number): boolean {
  return Date.now() - lastOpenCallTime >= 4 * 60 * 60 * 1000;
}

/**
 * Max simultaneous productions based on studio level.
 * Starts at 3, max 12.
 */
export function getMaxProductions(studioLevel: number): number {
  if (studioLevel <= 2) return 3;
  if (studioLevel <= 4) return 4;
  if (studioLevel <= 6) return 6;
  if (studioLevel <= 8) return 8;
  if (studioLevel <= 9) return 10;
  return 12;
}

/**
 * Tour earnings for an artist.
 */
export function calculateTourEarnings(artist: Artist): number {
  return artist.talent * 5000;
}

/**
 * Sync licensing passive income per minute based on level.
 */
export function calculateSyncIncome(syncLevel: number, catalogSize: number): number {
  if (syncLevel === 0) return 0;
  return syncLevel * 50 * Math.sqrt(catalogSize);
}
