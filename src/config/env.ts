/**
 * Typed access to public env vars. Expo inlines `process.env.EXPO_PUBLIC_*` at build time,
 * so each variable must be referenced by its full literal name (no dynamic lookups).
 */
export type CatalogSource = 'mock' | 'shopify';

function catalogSource(value: string | undefined): CatalogSource {
  if (value === 'shopify') return 'shopify';
  if (value && value !== 'mock') {
    console.warn(`[env] Unknown EXPO_PUBLIC_CATALOG_SOURCE "${value}", falling back to "mock".`);
  }
  return 'mock';
}

export const env = {
  catalogSource: catalogSource(process.env.EXPO_PUBLIC_CATALOG_SOURCE),
  shopify: {
    storeDomain: process.env.EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN ?? '',
    storefrontToken: process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN ?? '',
    apiVersion: process.env.EXPO_PUBLIC_SHOPIFY_API_VERSION || '2026-10',
  },
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
    key: process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '',
  },
} as const;

export const isSupabaseConfigured = Boolean(env.supabase.url && env.supabase.key);
