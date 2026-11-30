import { round2 } from "./utils";

/**
 * Wholesale (bulk-buy) pricing.
 *
 * The same functions run in the basket and in /api/checkout, so the price a customer sees is the
 * price they pay. Discounts apply per product line and never on top of a sale price.
 *
 * TODO: the rates below are placeholders. Confirm them with the shop before launch.
 * To add a product: tick `wholesale` in src/data/showcase.json, or give it the "Wholesale" tag in WooCommerce.
 * Keep wholesale to zero-rated food unless VAT on the discounted line has been checked with an accountant.
 */
export const WHOLESALE_TIERS = [
  { min: 6, off: 5 },
  { min: 12, off: 8 },
  { min: 24, off: 12 },
] as const;

export const maxWholesaleDiscount = Math.max(...WHOLESALE_TIERS.map((t) => t.off));

interface Priced {
  price: number;
  regularPrice?: number | null;
  wholesale?: boolean;
}

export const isWholesale = (p: Priced) => Boolean(p.wholesale) && !p.regularPrice;

export function wholesaleTier(p: Priced, quantity: number) {
  if (!isWholesale(p)) return null;
  return WHOLESALE_TIERS.findLast((t) => quantity >= t.min) ?? null;
}

export function nextWholesaleTier(p: Priced, quantity: number) {
  if (!isWholesale(p)) return null;
  return WHOLESALE_TIERS.find((t) => quantity < t.min) ?? null;
}

/** Price per item at this quantity, rounded to the penny. */
export function unitPrice(p: Priced, quantity: number) {
  const tier = wholesaleTier(p, quantity);
  return tier ? round2(p.price * (1 - tier.off / 100)) : p.price;
}

export const lineTotal = (p: Priced, quantity: number) => round2(unitPrice(p, quantity) * quantity);
