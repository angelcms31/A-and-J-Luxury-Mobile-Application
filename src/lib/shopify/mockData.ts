/**
 * Invented sample items for the mock catalog, transcribed from the prototype's sample list
 * (shared/core.js, RAW). Brands and items are fictional. No real A&J items or photos belong here.
 */
import type { Collection, Product } from './types';

type Row = [
  category: string,
  brand: string,
  title: string,
  price: number,
  condition: string,
  inclusions: string,
  flaws: string,
  color: string,
  material: string,
  size: string,
];

// prettier-ignore
const ROWS: Row[] = [
  ['bags', 'Maison Aurel', 'Structured Top-Handle Bag in Black', 185000, '9.5/10', 'Dustbag, strap', 'Light corner wear', 'Black', 'Calfskin leather', '28 × 21 × 12 cm'],
  ['bags', 'Casa Verdi', 'Quilted Shoulder Bag with Chain in Cream', 142000, '9/10', 'Dustbag', 'Minor scuff on base', 'Cream', 'Lambskin leather', '25 × 15 × 7 cm'],
  ['bags', 'Atelier Sol', 'Canvas Tote in Tan', 68000, 'Brand New', 'Dustbag, tag', 'None', 'Tan', 'Coated canvas', '36 × 30 × 15 cm'],
  ['bags', 'Belmonte', 'Mini Bucket Bag in Burgundy', 96000, '9.8/10', 'Dustbag, strap, box', 'None', 'Burgundy', 'Smooth leather', '20 × 18 × 12 cm'],
  ['watches', 'Lumière', 'Ladies Steel Watch with Diamond Bezel', 96000, '9.3/10', 'Box, papers', 'Fine hairlines on strap', 'Silver', 'Stainless steel', '28 mm case'],
  ['watches', 'Veloce', 'Automatic Chronograph 40mm', 210000, '9.8/10', 'Box, papers, extra strap', 'None', 'Steel and blue', 'Stainless steel', '40 mm case'],
  ['watches', 'Lumière', 'Gold-tone Dress Watch', 54000, '8.8/10', 'Box', 'Light case scratches', 'Gold', 'Gold-plated steel', '32 mm case'],
  ['watches', 'Nocturne', 'Skeleton Automatic in Rose Gold', 168000, 'Brand New', 'Box, papers, tag', 'None', 'Rose gold', 'Steel, PVD finish', '41 mm case'],
  ['jewelry', 'Orfèvre Noir', 'Solitaire Ring in 18K Gold', 120000, 'Brand New', 'Box, pouch', 'None', 'Yellow gold', '18K gold, white stone', 'Size 6'],
  ['jewelry', 'Orfèvre Noir', 'Pearl Drop Earrings', 38000, '9.5/10', 'Pouch', 'None', 'White', 'Freshwater pearl, gold-plated', '3.5 cm drop'],
  ['jewelry', 'Atelier Sol', 'Chain Bracelet in Silver', 27000, '9/10', 'Pouch', 'Slight tarnish on clasp', 'Silver', 'Sterling silver', '18 cm'],
  ['jewelry', 'Belmonte', 'Gold Pendant Necklace', 74000, '9.7/10', 'Box, pouch', 'None', 'Yellow gold', '18K gold', '45 cm chain'],
  ['shoes', 'Casa Verdi', 'Leather Slingback Flats in Black', 32000, '9.3/10', 'Box, dustbag', 'Sole wear', 'Black', 'Leather', 'EU 38'],
  ['shoes', 'Veloce', 'Low-top Sneakers in White', 24000, '9/10', 'Box', 'Light creasing', 'White', 'Leather', 'EU 40'],
  ['shoes', 'Maison Aurel', 'Block-heel Pumps in Nude', 41000, 'Brand New', 'Box, dustbag', 'None', 'Nude', 'Patent leather', 'EU 37.5'],
  ['shoes', 'Atelier Sol', 'Suede Loafers in Chocolate', 36000, '9.5/10', 'Dustbag', 'Light sole scuffs', 'Brown', 'Suede', 'EU 39'],
  ['wallets', 'Atelier Sol', 'Zip Wallet in Burgundy', 52000, 'Brand New', 'Box, felt, booklet', 'None', 'Burgundy', 'Grained leather', '19 × 10 cm'],
  ['wallets', 'Maison Aurel', 'Card Holder in Caviar Leather', 29000, '9.5/10', 'Box', 'None', 'Black', 'Caviar leather', '11 × 8 cm'],
  ['wallets', 'Casa Verdi', 'Wallet on Chain in Black', 88000, '9/10', 'Dustbag', 'Edge rubbing', 'Black', 'Lambskin leather', '19 × 12 cm'],
  ['wallets', 'Belmonte', 'Bifold Wallet in Navy', 31000, '9.6/10', 'Box', 'None', 'Navy', 'Smooth leather', '11 × 9 cm'],
  ['accessories', 'Lumière', 'Oversized Sunglasses with Case', 22000, '9.5/10', 'Case, cloth', 'None', 'Black', 'Acetate', 'One size'],
  ['accessories', 'Veloce', 'Silk Scarf in Orange', 18000, 'Brand New', 'Box', 'None', 'Orange', 'Silk twill', '90 × 90 cm'],
  ['accessories', 'Casa Verdi', 'Leather Belt with Gold Buckle', 26000, '9.3/10', 'Dustbag', 'Minor hole stretching', 'Black', 'Leather, gold-tone buckle', '85 cm'],
  ['accessories', 'Nocturne', 'Wool-Silk Shawl in Charcoal', 34000, '9.8/10', 'Box', 'None', 'Charcoal', 'Wool-silk blend', '140 × 140 cm'],
];

const CATEGORIES: [handle: string, title: string][] = [
  ['bags', 'Bags'],
  ['watches', 'Watches'],
  ['jewelry', 'Jewelry'],
  ['shoes', 'Shoes'],
  ['wallets', 'Wallets'],
  ['accessories', 'Accessories'],
];

const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const php = (n: number) => ({ amount: n.toFixed(1), currencyCode: 'PHP' });

export const MOCK_PRODUCTS: Product[] = ROWS.map(
  ([category, brand, title, price, condition, inclusions, flaws, color, material, size], i) => ({
    id: `gid://mock/Product/${i + 1}`,
    handle: slug(`${brand} ${title}`),
    title,
    vendor: brand,
    productType: CATEGORIES.find(([h]) => h === category)?.[1] ?? category,
    description: `${title} by ${brand}. Condition ${condition}. Comes with: ${inclusions}.`,
    availableForSale: true,
    price: php(price),
    featuredImage: null,
    images: [],
    variants: [
      {
        id: `gid://mock/ProductVariant/${i + 1}`,
        title: 'Default Title',
        availableForSale: true,
        price: php(price),
      },
    ],
    details: { condition, inclusions, flaws, color, material, size },
    tags: [category, ...(condition === 'Brand New' ? ['brand-new'] : [])],
  }),
);

/** handle -> category handle, for collection filtering in the mock. */
export const MOCK_PRODUCT_CATEGORY: Record<string, string> = Object.fromEntries(
  ROWS.map((row, i) => [MOCK_PRODUCTS[i]!.handle, row[0]]),
);

export const MOCK_COLLECTIONS: Collection[] = CATEGORIES.map(([handle, title]) => ({
  id: `gid://mock/Collection/${handle}`,
  handle,
  title,
  description: '',
  image: null,
}));
