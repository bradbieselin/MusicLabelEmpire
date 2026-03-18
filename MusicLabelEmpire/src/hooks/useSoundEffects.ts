import { useRef, useEffect, useCallback } from 'react';
import { Audio } from 'expo-av';

type SoundName = 'cash_collect' | 'upgrade' | 'chart_rise' | 'song_complete' | 'prestige';

// Sound effects are disabled by default.
// This hook loads placeholder sounds and can be toggled via settings.

let soundsEnabled = false;

export function setSoundsEnabled(enabled: boolean) {
  soundsEnabled = enabled;
}

export function useSoundEffects() {
  const soundsRef = useRef<Record<string, Audio.Sound | null>>({});

  useEffect(() => {
    // Preload sounds on mount
    // In production, these would load actual .mp3 files from assets
    // For now, we just set up the structure
    return () => {
      // Cleanup sounds on unmount
      Object.values(soundsRef.current).forEach((sound) => {
        if (sound) {
          sound.unloadAsync().catch(() => {});
        }
      });
    };
  }, []);

  const playSound = useCallback(async (name: SoundName) => {
    if (!soundsEnabled) return;

    try {
      // In production:
      // const soundFiles: Record<SoundName, any> = {
      //   cash_collect: require('../../assets/sounds/cash_collect.mp3'),
      //   upgrade: require('../../assets/sounds/upgrade.mp3'),
      //   chart_rise: require('../../assets/sounds/chart_rise.mp3'),
      //   song_complete: require('../../assets/sounds/song_complete.mp3'),
      //   prestige: require('../../assets/sounds/prestige.mp3'),
      // };
      // const { sound } = await Audio.Sound.createAsync(soundFiles[name]);
      // await sound.playAsync();
      // sound.setOnPlaybackStatusUpdate((status) => {
      //   if (status.isLoaded && status.didJustFinish) sound.unloadAsync();
      // });

      // Dev: just log
      if (__DEV__) console.log(`[Sound] ${name}`);
    } catch (e) {
      console.warn('[Sound] Failed to play:', name, e);
    }
  }, []);

  return { playSound };
}
