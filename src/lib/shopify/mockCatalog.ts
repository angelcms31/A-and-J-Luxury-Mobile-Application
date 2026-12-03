/**
 * Mock catalog: works with no Shopify access. Uses the invented sample items in mockData.ts.
 * Carts live in memory (lost on reload) and have no checkout URL.
 */
import { MOCK_COLLECTIONS, MOCK_PRODUCT_CATEGORY, MOCK_PRODUCTS } from './mockData';
import {
  CatalogError,
  type Cart,
  type CartLineInput,
  type CatalogProvider,
  type Page,
  type Product,
} from './types';

const LATENCY_MS = 150; // lets screens show their loading states during development
const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

function paginate<T>(all: T[], first = 20, after?: string | null): Page<T> {
  const start = after ? Number(after) : 0;
  const items = all.slice(start, start + first);
  const end = start + items.length;
  return {
    items,
    pageInfo: { hasNextPage: end < all.length, endCursor: items.length ? String(end) : null },
  };
}

const price = (p: Product) => Number(p.price.amount);

const carts = new Map<string, Map<string, number>>(); // cartId -> (merchandiseId -> qty)
let cartSeq = 0;

function toCart(id: string): Cart {
  const quantities = carts.get(id);
  if (!quantities) throw new CatalogError(`Cart not found: ${id}`);
  const lines = [...quantities.entries()].flatMap(([merchandiseId, quantity], i) => {
    const product = MOCK_PRODUCTS.find((p) => p.variants.some((v) => v.id === merchandiseId));
    if (!product) return [];
    return [
      {
        id: `${id}/line/${i}`,
        quantity,
        merchandiseId,
        productHandle: product.handle,
        title: product.title,
        vendor: product.vendor,
        price: product.price,
        image: product.featuredImage,
      },
    ];
  });
  const subtotal = lines.reduce((sum, l) => sum + Number(l.price.amount) * l.quantity, 0);
  return {
    id,
    checkoutUrl: null,
    totalQuantity: lines.reduce((sum, l) => sum + l.quantity, 0),
    subtotal: { amount: subtotal.toFixed(1), currencyCode: 'PHP' },
    lines,
  };
}

function addLines(id: string, lines: CartLineInput[]) {
  const quantities = carts.get(id);
  if (!quantities) throw new CatalogError(`Cart not found: ${id}`);
  for (const { merchandiseId, quantity } of lines) {
    const known = MOCK_PRODUCTS.some((p) => p.variants.some((v) => v.id === merchandiseId));
    if (!known) throw new CatalogError(`Unknown merchandise: ${merchandiseId}`);
    // Resale items are one of a kind: cap each line at 1, like a real single-stock listing.
    quantities.set(merchandiseId, Math.min(1, (quantities.get(merchandiseId) ?? 0) + quantity));
  }
}

export const mockCatalog: CatalogProvider = {
  source: 'mock',

  async listProducts({ first, after, collection, sort = 'NEWEST' } = {}) {
    await wait();
    let all = collection
      ? MOCK_PRODUCTS.filter((p) => MOCK_PRODUCT_CATEGORY[p.handle] === collection)
      : [...MOCK_PRODUCTS];
    if (sort === 'PRICE_ASC') all = all.sort((a, b) => price(a) - price(b));
    if (sort === 'PRICE_DESC') all = all.sort((a, b) => price(b) - price(a));
    if (sort === 'NEWEST') all = all.reverse();
    return paginate(all, first, after);
  },

  async getProduct(handle) {
    await wait();
    return MOCK_PRODUCTS.find((p) => p.handle === handle) ?? null;
  },

  async search(query, { first, after } = {}) {
    await wait();
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = MOCK_PRODUCTS.filter((p) => {
      const text = `${p.title} ${p.vendor} ${p.productType} ${p.details.color ?? ''}`.toLowerCase();
      return terms.every((t) => text.includes(t));
    });
    return paginate(hits, first, after);
  },

  async collections() {
    await wait();
    return MOCK_COLLECTIONS;
  },

  async createCart(lines = []) {
    await wait();
    const id = `gid://mock/Cart/${++cartSeq}`;
    carts.set(id, new Map());
    addLines(id, lines);
    return toCart(id);
  },

  async addToCart(cartId, lines) {
    await wait();
    addLines(cartId, lines);
    return toCart(cartId);
  },

  async getCart(cartId) {
    await wait();
    return carts.has(cartId) ? toCart(cartId) : null;
  },

  async getCheckoutUrl() {
    return null; // no checkout with the mock catalog
  },
};
