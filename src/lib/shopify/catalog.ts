import { env } from '@/config/env';

import { mockCatalog } from './mockCatalog';
import { createShopifyCatalog } from './shopifyCatalog';
import type { CatalogProvider } from './types';

/**
 * The app's one catalog instance, chosen by EXPO_PUBLIC_CATALOG_SOURCE (mock | shopify).
 * Switching to Shopify needs env vars only, no code changes.
 */
export const catalog: CatalogProvider =
  env.catalogSource === 'shopify' ? createShopifyCatalog() : mockCatalog;
