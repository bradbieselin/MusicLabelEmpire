import { useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import { useGameStore } from '../store/gameStore';

// Test ad unit IDs
const TEST_INTERSTITIAL_AD_UNIT_ID = Platform.select({
  ios: 'ca-app-pub-3940256099942544/4411468910',
  android: 'ca-app-pub-3940256099942544/1033173712',
  default: '',
});

const MIN_SESSION_TIME_MS = 3 * 60 * 1000; // 3 minutes
const MIN_BETWEEN_ADS_MS = 3 * 60 * 1000;  // 3 minutes

export function useInterstitialAd() {
  const adLoadedRef = useRef(false);

  const loadAd = useCallback(async () => {
    try {
      // In real build: use react-native-google-mobile-ads
      // const { InterstitialAd, AdEventType } = await import('react-native-google-mobile-ads');
      // const interstitial = InterstitialAd.createForAdRequest(TEST_INTERSTITIAL_AD_UNIT_ID);
      // interstitial.addAdEventListener(AdEventType.LOADED, () => { adLoadedRef.current = true; });
      // interstitial.load();

      // Dev: simulate
      adLoadedRef.current = true;
    } catch (e) {
      console.warn('[InterstitialAd] Failed to load:', e);
    }
  }, []);

  const showInterstitialIfReady = useCallback(async (): Promise<boolean> => {
    const state = useGameStore.getState();
    const now = Date.now();

    // Check if ad-free entitlement (will be wired up with RevenueCat)
    // if (isAdFree) return false;

    // Never within first 3 minutes of session
    if (now - state.firstInstallTime < MIN_SESSION_TIME_MS) {
      return false;
    }

    // Never more than once per 3 minutes
    if (now - state.lastInterstitialTime < MIN_BETWEEN_ADS_MS) {
      return false;
    }

    if (!adLoadedRef.current) {
      loadAd();
      return false;
    }

    try {
      // In real build: show the actual interstitial
      // await interstitial.show();

      // Dev: simulate
      await new Promise((resolve) => setTimeout(resolve, 100));

      useGameStore.setState({ lastInterstitialTime: now });
      adLoadedRef.current = false;
      loadAd(); // Preload next

      return true;
    } catch (e) {
      console.warn('[InterstitialAd] Failed to show:', e);
      return false;
    }
  }, [loadAd]);

  return { showInterstitialIfReady, loadAd };
}
