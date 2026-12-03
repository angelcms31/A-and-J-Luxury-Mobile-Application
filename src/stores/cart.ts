import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Only the cart id is stored locally. The cart itself (lines, totals, checkoutUrl)
 * lives in Shopify and is read through the CatalogProvider.
 */
interface CartState {
  cartId: string | null;
  setCartId: (cartId: string | null) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cartId: null,
      setCartId: (cartId) => set({ cartId }),
      clear: () => set({ cartId: null }),
    }),
    { name: 'aj.cart', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
