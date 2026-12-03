import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';

import { env } from '@/config/env';

/**
 * Apollo Client for the Shopify Storefront API.
 * Only created when EXPO_PUBLIC_CATALOG_SOURCE=shopify.
 *
 * Caching: screens read catalog data through TanStack Query (one hook style for mock and
 * Shopify), so Apollo is used as the GraphQL transport with `network-only` by default to
 * avoid two caches disagreeing.
 */
export function createStorefrontClient() {
  const { storeDomain, storefrontToken, apiVersion } = env.shopify;
  if (!storeDomain || !storefrontToken) {
    throw new Error(
      'Shopify catalog selected but EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN or ' +
        'EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN is missing. Set them, or use EXPO_PUBLIC_CATALOG_SOURCE=mock.',
    );
  }

  return new ApolloClient({
    link: new HttpLink({
      uri: `https://${storeDomain}/api/${apiVersion}/graphql.json`,
      headers: { 'X-Shopify-Storefront-Access-Token': storefrontToken },
    }),
    cache: new InMemoryCache({
      possibleTypes: { SearchResultItem: ['Product', 'Page', 'Article'] },
    }),
    defaultOptions: {
      query: { fetchPolicy: 'network-only' },
      watchQuery: { fetchPolicy: 'network-only' },
    },
  });
}
