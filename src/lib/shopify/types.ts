/**
 * App-side catalog types. Both the mock and the Shopify implementation return these shapes,
 * so screens never depend on raw Storefront API responses.
 *
 * Shopify is the source of truth for products, collections, stock, carts and orders.
 * Never copy these into Supabase: store only Shopify ids/handles as references.
 */

export interface Money {
  /** Decimal string, as the Storefront API returns it (e.g. "185000.0"). */
  amount: string;
  currencyCode: string;
}

export interface Image {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface ProductVariant {
  /** Shopify merchandise id (gid://shopify/ProductVariant/...). Used for cart lines. */
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
}

/** Resale-specific details. In Shopify these come from product metafields (namespace "custom"). */
export interface ProductDetails {
  condition: string | null;
  inclusions: string | null;
  flaws: string | null;
  color: string | null;
  material: string | null;
  size: string | null;
}

export interface Product {
  /** Shopify product id (gid://shopify/Product/...). */
  id: string;
  /** URL-safe handle. Routes use the handle: /p/[id] where id = handle. */
  handle: string;
  title: string;
  /** Brand. */
  vendor: string;
  /** Category. */
  productType: string;
  description: string;
  availableForSale: boolean;
  price: Money;
  /** null = show the themed placeholder. */
  featuredImage: Image | null;
  images: Image[];
  variants: ProductVariant[];
  details: ProductDetails;
  tags: string[];
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: Image | null;
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface Page<T> {
  items: T[];
  pageInfo: PageInfo;
}

export interface CartLineInput {
  merchandiseId: string;
  quantity: number;
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandiseId: string;
  productHandle: string;
  title: string;
  vendor: string;
  price: Money;
  image: Image | null;
}

export interface Cart {
  id: string;
  /** null when the source cannot check out (mock catalog). */
  checkoutUrl: string | null;
  totalQuantity: number;
  subtotal: Money;
  lines: CartLine[];
}

export type ProductSort = 'NEWEST' | 'PRICE_ASC' | 'PRICE_DESC' | 'RELEVANCE';

export interface ListProductsOptions {
  first?: number;
  after?: string | null;
  /** Limit to one collection (by handle). */
  collection?: string;
  sort?: ProductSort;
}

export interface SearchOptions {
  first?: number;
  after?: string | null;
}

/**
 * The single catalog contract. Pick the implementation with EXPO_PUBLIC_CATALOG_SOURCE.
 */
export interface CatalogProvider {
  readonly source: 'mock' | 'shopify';
  listProducts(options?: ListProductsOptions): Promise<Page<Product>>;
  /** Look up by handle (route param). Returns null when not found. */
  getProduct(handle: string): Promise<Product | null>;
  search(query: string, options?: SearchOptions): Promise<Page<Product>>;
  collections(): Promise<Collection[]>;
  createCart(lines?: CartLineInput[]): Promise<Cart>;
  addToCart(cartId: string, lines: CartLineInput[]): Promise<Cart>;
  getCart(cartId: string): Promise<Cart | null>;
  /** URL to hand to Checkout Kit's present(). null when checkout is unavailable (mock). */
  getCheckoutUrl(cartId: string): Promise<string | null>;
}

export class CatalogError extends Error {
  constructor(
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'CatalogError';
  }
}
