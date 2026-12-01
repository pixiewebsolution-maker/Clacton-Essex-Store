import { round2 } from "./utils";

/**
 * Bulk-discount calculations for approved wholesale customers.
 *
 * There are no rates in this file, because it's sent to every visitor's browser. Staff set them in
 * WordPress (WooCommerce > Wholesale discounts), and the server only sends them to approved customers
 * who are logged in. Pass `null` for everyone else, which always gives the normal price.
 *
 * The basket and /api/checkout use the same functions, and the server always fetches the rates again.
 * Discounts apply to each basket line, and never on top of a sale price.
 */
export interface WholesaleTier {
  min: number;
  /** Percentage off */
  off: number;
}

export interface BulkPricing {
  /** Smallest quantity first */
  tiers: WholesaleTier[];
  productIds: number[];
}

interface Priced {
  id: number;
  price: number;
  regularPrice?: number | null;
}

export const isWholesale = (p: Priced, pricing: BulkPricing | null) =>
  Boolean(pricing?.tiers.length && !p.regularPrice && pricing.productIds.includes(p.id));

export function wholesaleTier(p: Priced, quantity: number, pricing: BulkPricing | null) {
  if (!pricing || !isWholesale(p, pricing)) return null;
  return pricing.tiers.findLast((t) => quantity >= t.min) ?? null;
}

export function nextWholesaleTier(p: Priced, quantity: number, pricing: BulkPricing | null) {
  if (!pricing || !isWholesale(p, pricing)) return null;
  return pricing.tiers.find((t) => quantity < t.min) ?? null;
}

/** Price per item at this quantity, rounded to the penny. */
export function unitPrice(p: Priced, quantity: number, pricing: BulkPricing | null) {
  const tier = wholesaleTier(p, quantity, pricing);
  return tier ? round2(p.price * (1 - tier.off / 100)) : p.price;
}

export const lineTotal = (p: Priced, quantity: number, pricing: BulkPricing | null) =>
  round2(unitPrice(p, quantity, pricing) * quantity);
