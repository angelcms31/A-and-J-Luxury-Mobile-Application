import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** "Browse as a guest" choice, remembered on the device until the user logs in or out. */
interface GuestState {
  isGuest: boolean;
  setGuest: (isGuest: boolean) => void;
}

export const useGuestStore = create<GuestState>()(
  persist((set) => ({ isGuest: false, setGuest: (isGuest) => set({ isGuest }) }), {
    name: 'aj.guest',
    storage: createJSONStorage(() => AsyncStorage),
  }),
);
