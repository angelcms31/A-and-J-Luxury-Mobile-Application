import type { Money } from '@/lib/shopify/types';

/** ₱185,000 (whole pesos, as the prototype shows prices). */
export function formatMoney({ amount, currencyCode }: Money): string {
  try {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 0,
    }).format(Number(amount));
  } catch {
    return `${currencyCode} ${Math.round(Number(amount)).toLocaleString()}`;
  }
}
