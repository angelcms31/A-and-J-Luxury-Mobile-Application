import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** Saved (hearted) product ids, kept on the device. Product data still comes from the catalog. */
interface SavedState {
  ids: string[];
  toggle: (productId: string) => void;
  isSaved: (productId: string) => boolean;
}

export const useSavedStore = create<SavedState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (productId) =>
        set(({ ids }) => ({
          ids: ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId],
        })),
      isSaved: (productId) => get().ids.includes(productId),
    }),
    { name: 'aj.saved', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
