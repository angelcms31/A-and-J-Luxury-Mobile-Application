/**
 * Real catalog backed by the Shopify Storefront API (GraphQL via Apollo).
 * Selected with EXPO_PUBLIC_CATALOG_SOURCE=shopify. Read-only for products/collections;
 * carts are Shopify carts, and checkout happens in Shopify Checkout Kit.
 */
import type { ApolloClient, DocumentNode } from '@apollo/client';

import { createStorefrontClient } from './apollo';
import {
  ADD_TO_CART,
  COLLECTION_PRODUCTS,
  CREATE_CART,
  GET_CART,
  GET_PRODUCT,
  LIST_COLLECTIONS,
  LIST_PRODUCTS,
  METAFIELD_KEYS,
  SEARCH_PRODUCTS,
} from './queries';
import {
  CatalogError,
  type Cart,
  type CatalogProvider,
  type Collection,
  type Image,
  type Money,
  type Page,
  type PageInfo,
  type Product,
  type ProductDetails,
  type ProductSort,
} from './types';

/* ---------- raw Storefront shapes (only the fields we query) ---------- */

interface RawProduct {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  productType: string;
  description: string;
  availableForSale: boolean;
  tags: string[];
  priceRange: { minVariantPrice: Money };
  featuredImage: Image | null;
  images: { nodes: Image[] };
  variants: {
    nodes: { id: string; title: string; availableForSale: boolean; price: Money }[];
  };
  metafields: ({ key: string; value: string } | null)[];
}

interface RawConnection<T> {
  nodes: T[];
  pageInfo: PageInfo;
}

interface RawCart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money };
  lines: {
    nodes: {
      id: string;
      quantity: number;
      merchandise: {
        id?: string;
        price?: Money;
        image?: Image | null;
        product?: { handle: string; title: string; vendor: string };
      };
    }[];
  };
}

interface CartUserError {
  field: string[] | null;
  message: string;
  code: string | null;
}

/* ---------- mappers ---------- */

function mapProduct(raw: RawProduct): Product {
  const details = Object.fromEntries(
    METAFIELD_KEYS.map((k) => [k, null]),
  ) as unknown as ProductDetails;
  for (const mf of raw.metafields) {
    if (mf && (METAFIELD_KEYS as readonly string[]).includes(mf.key)) {
      details[mf.key as keyof ProductDetails] = mf.value;
    }
  }
  return {
    id: raw.id,
    handle: raw.handle,
    title: raw.title,
    vendor: raw.vendor,
    productType: raw.productType,
    description: raw.description,
    availableForSale: raw.availableForSale,
    price: raw.priceRange.minVariantPrice,
    featuredImage: raw.featuredImage,
    images: raw.images.nodes,
    variants: raw.variants.nodes,
    details,
    tags: raw.tags,
  };
}

function mapPage(conn: RawConnection<RawProduct | Record<string, never>>): Page<Product> {
  return {
    // search() can return non-product nodes as empty objects; keep products only
    items: conn.nodes.filter((n): n is RawProduct => 'handle' in n).map(mapProduct),
    pageInfo: conn.pageInfo,
  };
}

function mapCart(raw: RawCart): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    subtotal: raw.cost.subtotalAmount,
    lines: raw.lines.nodes.flatMap((l) => {
      const m = l.merchandise;
      if (!m.id || !m.price || !m.product) return [];
      return [
        {
          id: l.id,
          quantity: l.quantity,
          merchandiseId: m.id,
          productHandle: m.product.handle,
          title: m.product.title,
          vendor: m.product.vendor,
          price: m.price,
          image: m.image ?? null,
        },
      ];
    }),
  };
}

function sortArgs(sort: ProductSort = 'NEWEST', inCollection: boolean) {
  switch (sort) {
    case 'PRICE_ASC':
      return { sortKey: 'PRICE', reverse: false };
    case 'PRICE_DESC':
      return { sortKey: 'PRICE', reverse: true };
    case 'RELEVANCE':
      return { sortKey: 'RELEVANCE', reverse: false };
    case 'NEWEST':
    default:
      return { sortKey: inCollection ? 'CREATED' : 'CREATED_AT', reverse: true };
  }
}

function assertNoUserErrors(errors: CartUserError[] | undefined) {
  if (errors?.length) {
    throw new CatalogError(errors.map((e) => e.message).join('; '), errors);
  }
}

/* ---------- provider ---------- */

export function createShopifyCatalog(
  client: ApolloClient = createStorefrontClient(),
): CatalogProvider {
  async function query<T>(document: DocumentNode, variables?: Record<string, unknown>) {
    const { data } = await client.query<T>({ query: document, variables });
    if (!data) throw new CatalogError('Empty response from Shopify');
    return data;
  }

  async function mutate<T>(document: DocumentNode, variables?: Record<string, unknown>) {
    const { data } = await client.mutate<T>({ mutation: document, variables });
    if (!data) throw new CatalogError('Empty response from Shopify');
    return data;
  }

  const catalog: CatalogProvider = {
    source: 'shopify',

    async listProducts({ first = 20, after = null, collection, sort } = {}) {
      if (collection) {
        const data = await query<{ collection: { products: RawConnection<RawProduct> } | null }>(
          COLLECTION_PRODUCTS,
          { handle: collection, first, after, ...sortArgs(sort, true) },
        );
        if (!data.collection)
          return { items: [], pageInfo: { hasNextPage: false, endCursor: null } };
        return mapPage(data.collection.products);
      }
      const data = await query<{ products: RawConnection<RawProduct> }>(LIST_PRODUCTS, {
        first,
        after,
        ...sortArgs(sort, false),
      });
      return mapPage(data.products);
    },

    async getProduct(handle) {
      const data = await query<{ product: RawProduct | null }>(GET_PRODUCT, { handle });
      return data.product ? mapProduct(data.product) : null;
    },

    async search(text, { first = 20, after = null } = {}) {
      const data = await query<{ search: RawConnection<RawProduct | Record<string, never>> }>(
        SEARCH_PRODUCTS,
        { query: text, first, after },
      );
      return mapPage(data.search);
    },

    async collections(): Promise<Collection[]> {
      const data = await query<{ collections: { nodes: Collection[] } }>(LIST_COLLECTIONS);
      return data.collections.nodes;
    },

    async createCart(lines = []) {
      const data = await mutate<{
        cartCreate: { cart: RawCart | null; userErrors: CartUserError[] };
      }>(CREATE_CART, { lines });
      assertNoUserErrors(data.cartCreate.userErrors);
      if (!data.cartCreate.cart) throw new CatalogError('Shopify did not return a cart');
      return mapCart(data.cartCreate.cart);
    },

    async addToCart(cartId, lines) {
      const data = await mutate<{
        cartLinesAdd: { cart: RawCart | null; userErrors: CartUserError[] };
      }>(ADD_TO_CART, { cartId, lines });
      assertNoUserErrors(data.cartLinesAdd.userErrors);
      if (!data.cartLinesAdd.cart) throw new CatalogError('Shopify did not return a cart');
      return mapCart(data.cartLinesAdd.cart);
    },

    async getCart(cartId) {
      const data = await query<{ cart: RawCart | null }>(GET_CART, { id: cartId });
      return data.cart ? mapCart(data.cart) : null; // null = expired/completed cart
    },

    async getCheckoutUrl(cartId) {
      const cart = await catalog.getCart(cartId);
      return cart?.checkoutUrl ?? null;
    },
  };

  return catalog;
}
