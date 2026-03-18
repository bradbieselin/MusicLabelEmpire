import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { AdPlacement } from '../types/game';
import { useGameStore } from '../store/gameStore';

// Test ad unit IDs - swap for production via env vars
const TEST_REWARDED_AD_UNIT_ID = Platform.select({
  ios: 'ca-app-pub-3940256099942544/1712485313',
  android: 'ca-app-pub-3940256099942544/5224354917',
  default: '',
});

interface UseRewardedAdReturn {
  showAd: () => Promise<boolean>;
  isLoading: boolean;
  isAvailable: boolean;
}

export function useRewardedAd(placement: AdPlacement): UseRewardedAdReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);
  const dailyAdsWatched = useGameStore((s) => s.dailyAdsWatched);

  const isAvailable = dailyAdsWatched < 6 && !isLoading;

  // Preload ad
  useEffect(() => {
    loadAd();
  }, []);

  const loadAd = useCallback(async () => {
    try {
      // In real build: use react-native-google-mobile-ads
      // const { RewardedAd, RewardedAdEventType, TestIds } = await import('react-native-google-mobile-ads');
      // const rewarded = RewardedAd.createForAdRequest(TEST_REWARDED_AD_UNIT_ID);
      // rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => setAdLoaded(true));
      // rewarded.load();

      // For development: simulate ad availability
      setAdLoaded(true);
    } catch (e) {
      console.warn('[RewardedAd] Failed to load:', e);
    }
  }, []);

  const showAd = useCallback(async (): Promise<boolean> => {
    if (dailyAdsWatched >= 6) return false;

    setIsLoading(true);

    try {
      // In real build: show the actual ad
      // await rewarded.show();

      // For development: simulate ad completion with a delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Apply reward
      const state = useGameStore.getState();
      state.watchRewardedAd(placement);

      // Preload next ad
      setAdLoaded(false);
      loadAd();

      setIsLoading(false);
      return true;
    } catch (e) {
      console.warn('[RewardedAd] Failed to show:', e);
      setIsLoading(false);
      return false;
    }
  }, [placement, dailyAdsWatched, loadAd]);

  return { showAd, isLoading, isAvailable };
}
