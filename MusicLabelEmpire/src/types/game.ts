export type Genre = 'Pop' | 'Hip-Hop' | 'R&B' | 'EDM' | 'Country' | 'Latin' | 'Rock' | 'K-Pop';

export type Market = 'US' | 'UK' | 'Europe' | 'Latin America' | 'Asia' | 'Global';

export type SongPhase = 'production' | 'hot' | 'trending' | 'catalog' | 'legacy';

export type AdPlacement =
  | 'OFFLINE_INCOME_BOOST'
  | 'CHART_ROCKET'
  | 'STUDIO_SPEED_UP'
  | 'HYPE_BURST'
  | 'EXTRA_SCOUT'
  | 'TOUR_BONUS';

export interface Artist {
  id: string;
  name: string;
  talent: number;        // 1-100
  starPower: number;     // 1-100
  fanBase: number;
  primaryGenre: Genre;
  secondaryGenre: Genre | null;
  stamina: number;       // 1-100
  level: number;         // 1-50
  isLegend: boolean;
  isOnTour: boolean;
  tourEndTime: number | null;
  assignedToStudio: boolean;
}

export interface Song {
  id: string;
  artistId: string;
  title: string;
  genre: Genre;
  market: Market;
  productionStartTime: number;
  productionDuration: number;  // ms
  isReleased: boolean;
  releaseTime: number | null;
  chartPositions: Partial<Record<Market, number>>;
  revenuePerMinute: number;
  isLegacy: boolean;
  phase: SongPhase;
}

export interface LabelUpgrades {
  studioLevel: number;            // 1-10
  anrOfficeLevel: number;         // 1-8
  marketingFloorLevel: number;    // 1-8
  managementSuiteLevel: number;   // 1-6
  distributionDealLevel: number;  // 1-5
  syncLicensingLevel: number;     // 1-4
  prestigeOfficeLevel: number;    // 1-3
}

export interface Mission {
  id: string;
  description: string;
  target: number;
  progress: number;
  reward: number;
  rewardType: 'cash' | 'hype' | 'diamonds';
  completed: boolean;
}

export interface GameState {
  // Currency
  cash: number;
  hype: number;
  diamonds: number;
  labelValue: number;
  labelName: string;

  // Infrastructure
  upgrades: LabelUpgrades;

  // Artists
  signedArtists: Artist[];
  legendArtists: Artist[];
  lastOpenCallTime: number;

  // Songs
  activeSongs: Song[];
  catalog: Song[];

  // Offline
  lastCollectionTime: number;
  offlineCapHours: number;

  // Progression
  prestigeTier: number;
  unlockedMarkets: Market[];

  // Daily
  dailyMissions: Mission[];
  dailyAdsWatched: number;
  lastMissionReset: number;

  // Timestamps
  firstInstallTime: number;
  lastInterstitialTime: number;
}
