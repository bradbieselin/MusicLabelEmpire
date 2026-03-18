import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  userId: string | null;
  authId: string | null;
  username: string;
  isGuest: boolean;
  isAdFree: boolean;
  hasGoldPass: boolean;

  setUser: (userId: string, authId: string, username: string) => void;
  setGuest: () => void;
  setAdFree: (value: boolean) => void;
  setGoldPass: (value: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: null,
      authId: null,
      username: 'Player',
      isGuest: true,
      isAdFree: false,
      hasGoldPass: false,

      setUser: (userId: string, authId: string, username: string) => {
        set({ userId, authId, username, isGuest: false });
      },

      setGuest: () => {
        set({ userId: null, authId: null, username: 'Player', isGuest: true });
      },

      setAdFree: (value: boolean) => {
        set({ isAdFree: value });
      },

      setGoldPass: (value: boolean) => {
        set({ hasGoldPass: value });
      },

      logout: () => {
        set({ userId: null, authId: null, username: 'Player', isGuest: true });
      },
    }),
    {
      name: 'music-label-empire-auth',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
