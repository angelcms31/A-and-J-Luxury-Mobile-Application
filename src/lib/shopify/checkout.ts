import { ShopifyCheckout } from '@shopify/checkout-kit-react-native';

/**
 * Shopify Checkout Kit (v4, @shopify/checkout-kit-react-native). Native module:
 * needs a dev build (`npm run build:dev`), not Expo Go.
 *
 * Usage (feature work, not built yet):
 *   const url = await catalog.getCheckoutUrl(cartId);
 *   if (url) shopifyCheckout.present(url);
 *
 * Payment methods (bank transfer, GCash, COD, cash on pick-up) are configured in Shopify
 * admin, not in the app.
 */
export const shopifyCheckout = new ShopifyCheckout();
