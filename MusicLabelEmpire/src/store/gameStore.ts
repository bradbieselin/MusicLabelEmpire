import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GameState, Artist, Song, LabelUpgrades, Mission, Market,
  Genre, SongPhase, AdPlacement,
} from '../types/game';
import { generateSongTitle, generateSongId } from '../constants/songs';

const initialUpgrades: LabelUpgrades = {
  studioLevel: 1,
  anrOfficeLevel: 0,
  marketingFloorLevel: 0,
  managementSuiteLevel: 0,
  distributionDealLevel: 0,
  syncLicensingLevel: 0,
  prestigeOfficeLevel: 0,
};

const initialState: GameState = {
  cash: 0,
  hype: 100,
  diamonds: 10,
  labelValue: 0,
  labelName: 'My Label',

  upgrades: initialUpgrades,

  signedArtists: [],
  legendArtists: [],
  lastOpenCallTime: 0,

  activeSongs: [],
  catalog: [],

  lastCollectionTime: Date.now(),
  offlineCapHours: 8,

  prestigeTier: 0,
  unlockedMarkets: ['US'] as Market[],

  dailyMissions: [],
  dailyAdsWatched: 0,
  lastMissionReset: 0,

  firstInstallTime: Date.now(),
  lastInterstitialTime: 0,
};

// Upgrade base costs
const UPGRADE_BASE_COSTS: Record<keyof LabelUpgrades, number> = {
  studioLevel: 500,
  anrOfficeLevel: 800,
  marketingFloorLevel: 1200,
  managementSuiteLevel: 2000,
  distributionDealLevel: 5000,
  syncLicensingLevel: 8000,
  prestigeOfficeLevel: 20000,
};

const UPGRADE_MAX_LEVELS: Record<keyof LabelUpgrades, number> = {
  studioLevel: 10,
  anrOfficeLevel: 8,
  marketingFloorLevel: 8,
  managementSuiteLevel: 6,
  distributionDealLevel: 5,
  syncLicensingLevel: 4,
  prestigeOfficeLevel: 3,
};

function getUpgradeCost(room: keyof LabelUpgrades, currentLevel: number): number {
  const baseCost = UPGRADE_BASE_COSTS[room];
  return Math.floor(baseCost * Math.pow(2.5, currentLevel));
}

function getProductionTime(studioLevel: number): number {
  const baseMs = 2 * 60 * 60 * 1000; // 2 hours
  return Math.floor(baseMs * Math.pow(0.88, studioLevel - 1));
}

function getMaxSimultaneousProductions(studioLevel: number): number {
  if (studioLevel <= 2) return 3;
  if (studioLevel <= 4) return 4;
  if (studioLevel <= 6) return 6;
  if (studioLevel <= 8) return 8;
  if (studioLevel <= 9) return 10;
  return 12;
}

function getSongPhase(song: Song): SongPhase {
  if (!song.isReleased || !song.releaseTime) return 'production';
  if (song.isLegacy) return 'legacy';
  const elapsed = Date.now() - song.releaseTime;
  const hours24 = 24 * 60 * 60 * 1000;
  const days7 = 7 * 24 * 60 * 60 * 1000;
  if (elapsed < hours24) return 'hot';
  if (elapsed < days7) return 'trending';
  return 'catalog';
}

function getPhaseMultiplier(phase: SongPhase): number {
  switch (phase) {
    case 'hot': return 3.0;
    case 'trending': return 1.5;
    case 'legacy': return 1.25;
    case 'catalog': return 1.0;
    default: return 0;
  }
}

function getPrestigeMultiplier(prestigeTier: number): number {
  return 1 + prestigeTier * 0.25;
}

function calculateRevenuePerMinute(
  artist: Artist,
  song: Song,
  upgrades: LabelUpgrades,
  prestigeTier: number
): number {
  const genreMultiplier = 1.0; // Will be dynamic with trend system
  const chartBonus = getChartBonus(song);
  const studioTierMultiplier = upgrades.studioLevel * 0.15 + 1.0;
  const phaseMultiplier = getPhaseMultiplier(song.phase);
  const prestigeMultiplier = getPrestigeMultiplier(prestigeTier);

  return artist.talent * genreMultiplier * chartBonus * studioTierMultiplier * phaseMultiplier * prestigeMultiplier;
}

function getChartBonus(song: Song): number {
  const positions = Object.values(song.chartPositions);
  if (positions.length === 0) return 1.0;
  const best = Math.min(...positions);
  if (best === 1) return 2.5;
  if (best <= 5) return 1.8;
  if (best <= 10) return 1.4;
  if (best <= 20) return 1.15;
  return 1.0;
}

interface GameActions {
  collectOfflineIncome: () => number;
  signArtist: (artist: Artist) => void;
  startProduction: (artistId: string, genre: Genre, market: Market) => void;
  releaseCompletedSongs: () => void;
  upgradeRoom: (room: keyof LabelUpgrades) => boolean;
  collectStreamingRevenue: () => void;
  watchRewardedAd: (placement: AdPlacement) => void;
  completeMission: (missionId: string) => void;
  prestige: () => void;
  setLabelName: (name: string) => void;
  updateSongPhases: () => void;
  sendArtistOnTour: (artistId: string) => void;
  returnArtistFromTour: (artistId: string) => number;
  upgradeArtist: (artistId: string) => boolean;
  speedUpProduction: (songId: string, skipMs: number) => void;
  getOfflineIncomeAmount: () => number;
  canAffordUpgrade: (room: keyof LabelUpgrades) => boolean;
  getUpgradeCostForRoom: (room: keyof LabelUpgrades) => number;
}

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      collectOfflineIncome: (): number => {
        const state = get();
        const now = Date.now();
        const elapsed = now - state.lastCollectionTime;
        const maxMs = state.offlineCapHours * 60 * 60 * 1000;
        const cappedElapsed = Math.min(elapsed, maxMs);
        const minutes = cappedElapsed / (60 * 1000);

        const totalRevenuePerMin = state.catalog.reduce((sum, song) => sum + song.revenuePerMinute, 0);
        const offlineEfficiency = 0.8;
        const income = totalRevenuePerMin * minutes * offlineEfficiency * getPrestigeMultiplier(state.prestigeTier);

        set({
          cash: state.cash + income,
          labelValue: state.labelValue + income,
          lastCollectionTime: now,
        });

        return income;
      },

      getOfflineIncomeAmount: (): number => {
        const state = get();
        const now = Date.now();
        const elapsed = now - state.lastCollectionTime;
        const maxMs = state.offlineCapHours * 60 * 60 * 1000;
        const cappedElapsed = Math.min(elapsed, maxMs);
        const minutes = cappedElapsed / (60 * 1000);

        const totalRevenuePerMin = state.catalog.reduce((sum, song) => sum + song.revenuePerMinute, 0);
        const offlineEfficiency = 0.8;
        return totalRevenuePerMin * minutes * offlineEfficiency * getPrestigeMultiplier(state.prestigeTier);
      },

      signArtist: (artist: Artist) => {
        set((state) => ({
          signedArtists: [...state.signedArtists, artist],
          lastOpenCallTime: Date.now(),
        }));
      },

      startProduction: (artistId: string, genre: Genre, market: Market) => {
        const state = get();
        const maxSlots = getMaxSimultaneousProductions(state.upgrades.studioLevel);
        if (state.activeSongs.length >= maxSlots) return;

        const artist = state.signedArtists.find((a) => a.id === artistId);
        if (!artist || artist.assignedToStudio || artist.isOnTour) return;

        const song: Song = {
          id: generateSongId(),
          artistId,
          title: generateSongTitle(),
          genre,
          market,
          productionStartTime: Date.now(),
          productionDuration: getProductionTime(state.upgrades.studioLevel),
          isReleased: false,
          releaseTime: null,
          chartPositions: {},
          revenuePerMinute: 0,
          isLegacy: false,
          phase: 'production',
        };

        set((state) => ({
          activeSongs: [...state.activeSongs, song],
          signedArtists: state.signedArtists.map((a) =>
            a.id === artistId ? { ...a, assignedToStudio: true } : a
          ),
        }));
      },

      releaseCompletedSongs: () => {
        const state = get();
        const now = Date.now();
        const completed: Song[] = [];
        const stillActive: Song[] = [];

        for (const song of state.activeSongs) {
          if (now - song.productionStartTime >= song.productionDuration) {
            const artist = state.signedArtists.find((a) => a.id === song.artistId);
            const releasedSong: Song = {
              ...song,
              isReleased: true,
              releaseTime: now,
              phase: 'hot',
              chartPositions: { [song.market]: calculateInitialChartPosition(artist, state) },
              revenuePerMinute: artist
                ? calculateRevenuePerMinute(artist, { ...song, phase: 'hot' } as Song, state.upgrades, state.prestigeTier)
                : 0,
            };
            completed.push(releasedSong);
          } else {
            stillActive.push(song);
          }
        }

        if (completed.length > 0) {
          const freedArtistIds = completed.map((s) => s.artistId);
          set((state) => ({
            activeSongs: stillActive,
            catalog: [...state.catalog, ...completed],
            signedArtists: state.signedArtists.map((a) =>
              freedArtistIds.includes(a.id) ? { ...a, assignedToStudio: false } : a
            ),
          }));
        }
      },

      upgradeRoom: (room: keyof LabelUpgrades): boolean => {
        const state = get();
        const currentLevel = state.upgrades[room];
        const maxLevel = UPGRADE_MAX_LEVELS[room];
        if (currentLevel >= maxLevel) return false;

        const cost = getUpgradeCost(room, currentLevel);
        if (state.cash < cost) return false;

        const newUpgrades = { ...state.upgrades, [room]: currentLevel + 1 };

        // Handle management suite offline cap extension
        let newOfflineCapHours = state.offlineCapHours;
        if (room === 'managementSuiteLevel') {
          if (currentLevel + 1 === 1) newOfflineCapHours = 10;
          else if (currentLevel + 1 === 3) newOfflineCapHours = 12;
        }

        // Handle distribution deal market unlocks
        let newMarkets = [...state.unlockedMarkets];
        if (room === 'distributionDealLevel') {
          const marketUnlocks: Market[] = ['UK', 'Latin America', 'Europe', 'Asia', 'Global'];
          const unlockMarket = marketUnlocks[currentLevel];
          if (unlockMarket && !newMarkets.includes(unlockMarket)) {
            newMarkets.push(unlockMarket);
          }
        }

        set({
          cash: state.cash - cost,
          upgrades: newUpgrades,
          offlineCapHours: newOfflineCapHours,
          unlockedMarkets: newMarkets,
        });

        return true;
      },

      canAffordUpgrade: (room: keyof LabelUpgrades): boolean => {
        const state = get();
        const currentLevel = state.upgrades[room];
        if (currentLevel >= UPGRADE_MAX_LEVELS[room]) return false;
        return state.cash >= getUpgradeCost(room, currentLevel);
      },

      getUpgradeCostForRoom: (room: keyof LabelUpgrades): number => {
        const state = get();
        return getUpgradeCost(room, state.upgrades[room]);
      },

      collectStreamingRevenue: () => {
        const state = get();
        const totalRevenue = state.catalog.reduce((sum, song) => sum + song.revenuePerMinute, 0);
        const prestigeBonus = getPrestigeMultiplier(state.prestigeTier);
        const income = totalRevenue * prestigeBonus;

        if (income > 0) {
          set({
            cash: state.cash + income,
            labelValue: state.labelValue + income,
          });
        }
      },

      updateSongPhases: () => {
        const state = get();
        let changed = false;
        const updatedCatalog = state.catalog.map((song) => {
          const newPhase = getSongPhase(song);
          if (newPhase !== song.phase) {
            changed = true;
            const artist = state.signedArtists.find((a) => a.id === song.artistId)
              || state.legendArtists.find((a) => a.id === song.artistId);
            const updatedSong = { ...song, phase: newPhase };
            if (artist) {
              updatedSong.revenuePerMinute = calculateRevenuePerMinute(
                artist, updatedSong, state.upgrades, state.prestigeTier
              );
            }
            return updatedSong;
          }
          return song;
        });

        if (changed) {
          set({ catalog: updatedCatalog });
        }
      },

      watchRewardedAd: (placement: AdPlacement) => {
        const state = get();
        if (state.dailyAdsWatched >= 6) return;

        set({ dailyAdsWatched: state.dailyAdsWatched + 1 });

        switch (placement) {
          case 'OFFLINE_INCOME_BOOST': {
            // Double the last collected amount - handled externally
            break;
          }
          case 'HYPE_BURST': {
            set({ hype: state.hype + 500 });
            break;
          }
          case 'EXTRA_SCOUT': {
            set({ lastOpenCallTime: 0 }); // Reset cooldown
            break;
          }
          case 'CHART_ROCKET':
          case 'STUDIO_SPEED_UP':
          case 'TOUR_BONUS':
            // Handled contextually by the calling component
            break;
        }
      },

      completeMission: (missionId: string) => {
        const state = get();
        const mission = state.dailyMissions.find((m) => m.id === missionId);
        if (!mission || mission.completed) return;

        const updatedMissions = state.dailyMissions.map((m) =>
          m.id === missionId ? { ...m, completed: true } : m
        );

        const updates: Partial<GameState> = { dailyMissions: updatedMissions };
        switch (mission.rewardType) {
          case 'cash':
            updates.cash = state.cash + mission.reward;
            updates.labelValue = state.labelValue + mission.reward;
            break;
          case 'hype':
            updates.hype = state.hype + mission.reward;
            break;
          case 'diamonds':
            updates.diamonds = state.diamonds + mission.reward;
            break;
        }

        set(updates);
      },

      sendArtistOnTour: (artistId: string) => {
        const state = get();
        const artist = state.signedArtists.find((a) => a.id === artistId);
        if (!artist || artist.isOnTour || artist.assignedToStudio) return;

        set({
          signedArtists: state.signedArtists.map((a) =>
            a.id === artistId
              ? { ...a, isOnTour: true, tourEndTime: Date.now() + 4 * 60 * 60 * 1000 }
              : a
          ),
        });
      },

      returnArtistFromTour: (artistId: string): number => {
        const state = get();
        const artist = state.signedArtists.find((a) => a.id === artistId);
        if (!artist || !artist.isOnTour) return 0;

        const earnings = artist.talent * 5000;
        set({
          signedArtists: state.signedArtists.map((a) =>
            a.id === artistId
              ? { ...a, isOnTour: false, tourEndTime: null }
              : a
          ),
          cash: state.cash + earnings,
          labelValue: state.labelValue + earnings,
        });

        return earnings;
      },

      upgradeArtist: (artistId: string): boolean => {
        const state = get();
        const artist = state.signedArtists.find((a) => a.id === artistId);
        if (!artist || artist.level >= 50) return false;

        const cost = artist.level * 50; // Hype cost
        if (state.hype < cost) return false;

        const talentGain = Math.floor(Math.random() * 4) + 2; // 2-5
        const starPowerGain = Math.floor(Math.random() * 3) + 1;
        const fanBaseGain = Math.floor(artist.talent * 100 * (1 + artist.level * 0.1));

        const isNowLegend = artist.level + 1 >= 50;

        set({
          hype: state.hype - cost,
          signedArtists: state.signedArtists.map((a) =>
            a.id === artistId
              ? {
                  ...a,
                  level: a.level + 1,
                  talent: Math.min(100, a.talent + talentGain),
                  starPower: Math.min(100, a.starPower + starPowerGain),
                  fanBase: a.fanBase + fanBaseGain,
                  isLegend: isNowLegend,
                }
              : a
          ),
          legendArtists: isNowLegend
            ? [...state.legendArtists, { ...artist, level: artist.level + 1, isLegend: true }]
            : state.legendArtists,
        });

        return true;
      },

      speedUpProduction: (songId: string, skipMs: number) => {
        set((state) => ({
          activeSongs: state.activeSongs.map((s) =>
            s.id === songId
              ? { ...s, productionStartTime: s.productionStartTime - skipMs }
              : s
          ),
        }));
      },

      prestige: () => {
        const state = get();
        if (state.labelValue < 500_000_000) return;
        if (state.upgrades.prestigeOfficeLevel < 1) return;

        set({
          cash: 0,
          hype: 0,
          labelValue: 0,
          upgrades: { ...initialUpgrades },
          signedArtists: state.legendArtists.map((a) => ({ ...a })),
          activeSongs: [],
          catalog: [],
          lastCollectionTime: Date.now(),
          offlineCapHours: 8,
          prestigeTier: state.prestigeTier + 1,
          unlockedMarkets: ['US'],
          dailyMissions: [],
          dailyAdsWatched: 0,
          // Keep: legendArtists, diamonds, prestigeTier (incremented)
        });
      },

      setLabelName: (name: string) => {
        set({ labelName: name });
      },
    }),
    {
      name: 'music-label-empire-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

function calculateInitialChartPosition(artist: Artist | undefined, state: GameState): number {
  if (!artist) return 50;
  const raw = (artist.fanBase / 100000) + (artist.talent * 0.3) +
    (state.upgrades.marketingFloorLevel * 5) + (state.prestigeTier * 10) - 50;
  return Math.max(1, Math.min(100, Math.round(100 - raw)));
}
