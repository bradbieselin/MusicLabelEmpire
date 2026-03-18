import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useGameStore } from '../store/gameStore';
import { getPrestigeMultiplier } from '../utils/calculations';

const TICK_INTERVAL_MS = 60_000; // 60 seconds

export function useStreamingEngine() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const backgroundTimeRef = useRef<number>(0);

  useEffect(() => {
    const startEngine = () => {
      stopEngine();

      // Run all completion checks immediately
      runCompletionChecks();

      // Start streaming revenue ticks
      intervalRef.current = setInterval(() => {
        tick();
      }, TICK_INTERVAL_MS);
    };

    const stopEngine = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const tick = () => {
      const state = useGameStore.getState();

      // 1. Collect streaming revenue
      const totalRevenue = state.catalog.reduce((sum, song) => sum + song.revenuePerMinute, 0);
      const prestigeBonus = getPrestigeMultiplier(state.prestigeTier);
      const income = totalRevenue * prestigeBonus;

      if (income > 0) {
        useGameStore.setState({
          cash: state.cash + income,
          labelValue: state.labelValue + income,
        });

        if (__DEV__) {
          console.log(`[StreamingEngine] Tick: +$${income.toFixed(0)} (${state.catalog.length} songs)`);
        }
      }

      // 2. Update song phases
      state.updateSongPhases();

      // 3. Release completed songs
      state.releaseCompletedSongs();

      // 4. Check tour returns
      checkTourReturns();
    };

    const runCompletionChecks = () => {
      const state = useGameStore.getState();

      // Release any completed songs
      state.releaseCompletedSongs();

      // Update song phases
      state.updateSongPhases();

      // Check tour returns
      checkTourReturns();

      // Reset daily ads if midnight passed
      checkDailyReset();
    };

    const checkTourReturns = () => {
      const state = useGameStore.getState();
      const now = Date.now();

      for (const artist of state.signedArtists) {
        if (artist.isOnTour && artist.tourEndTime && now >= artist.tourEndTime) {
          state.returnArtistFromTour(artist.id);
        }
      }
    };

    const checkDailyReset = () => {
      const state = useGameStore.getState();
      const now = Date.now();
      const lastReset = state.lastMissionReset;
      const oneDayMs = 24 * 60 * 60 * 1000;

      if (now - lastReset >= oneDayMs) {
        useGameStore.setState({
          dailyAdsWatched: 0,
          lastMissionReset: now,
        });
      }
    };

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        // App came to foreground
        const bgDuration = Date.now() - backgroundTimeRef.current;

        if (__DEV__) {
          console.log(`[StreamingEngine] Foreground after ${Math.round(bgDuration / 1000)}s`);
        }

        // Run all checks before restarting engine
        startEngine();
      } else if (nextState === 'background' || nextState === 'inactive') {
        // App going to background
        backgroundTimeRef.current = Date.now();
        stopEngine();

        // Update lastCollectionTime is NOT changed here
        // Offline income will be calculated on next foreground
      }
    };

    // Start on mount
    startEngine();

    // Listen for app state changes
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      stopEngine();
      subscription.remove();
    };
  }, []);
}
