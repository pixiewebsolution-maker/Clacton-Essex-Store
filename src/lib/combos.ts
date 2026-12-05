import { formatPrice, round2 } from "./utils";
import { lineTotal, wholesaleTier, type BulkPricing, type WholesaleTier } from "./wholesale";

/**
 * Combo offers ("any 3 for £5", "buy 2, get 1 free") across chosen products.
 *
 * Staff set them in WordPress (WooCommerce > Combo offers, wordpress/clacton-combos.php). The basket and
 * /api/checkout both price the basket with `priceBasket`, and the server always fetches the offers again.
 *
 * - Products in a combo offer don't get wholesale bulk discounts as well. Discounts never stack.
 * - A product belongs to one offer at most. WordPress sends each product with the oldest offer it's in.
 * - The basket is grouped in the way that saves the customer the most, and a group is never charged
 *   more than its items cost on their own.
 */
export type ComboDeal =
  /** "Any 3 for £5". Tiers are sorted by quantity. */
  | { kind: "price"; tiers: { qty: number; price: number }[] }
  /** "Buy 2, get 1 free". The cheapest items in each group are free. */
  | { kind: "free"; buy: number; get: number };

export interface ComboOffer {
  id: number;
  slug: string;
  /** What staff called it, such as "Snack packets" */
  title: string;
  deal: ComboDeal;
  productIds: number[];
  /** Last day of the offer, as "2026-12-31", or null if it has no end date */
  ends: string | null;
}

/** "£4" or "£2.50" */
const money = (n: number) => (Number.isInteger(n) ? `£${n}` : formatPrice(n));

/** "Any 3 for £2.50, any 5 for £4" or "Buy 2, get 1 free" */
export function dealLabel(deal: ComboDeal) {
  if (deal.kind === "free") return `Buy ${deal.buy}, get ${deal.get} free`;
  return deal.tiers.map((t, i) => `${i ? "any" : "Any"} ${t.qty} for ${money(t.price)}`).join(", ");
}

/** The first tier only, for small badges: "Any 3 for £2.50" */
export function dealShortLabel(deal: ComboDeal) {
  if (deal.kind === "free") return dealLabel(deal);
  const t = deal.tiers[0];
  return `Any ${t.qty} for ${money(t.price)}`;
}

/** "31 December" */
export const offerEndDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" });

export const offerFor = (productId: number, offers: ComboOffer[]) => offers.find((o) => o.productIds.includes(productId)) ?? null;

/** UK date as "2026-12-31". Offers end at the end of their last day. */
export const isCurrent = (offer: ComboOffer, today: string) => !offer.ends || offer.ends >= today;

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */
export interface BasketLineInput {
  key: string;
  id: number;
  price: number;
  regularPrice?: number | null;
  quantity: number;
}

export interface PricedLine {
  /** What the customer pays for this line */
  total: number;
  /** The line at the normal price */
  full: number;
  offer: ComboOffer | null;
  /** Combo saving on this line */
  saving: number;
  tier: WholesaleTier | null;
}

export interface OfferProgress {
  offer: ComboOffer;
  /** Items from this offer in the basket */
  count: number;
  saving: number;
  /** What to add for the next saving, if anything */
  nudge: string | null;
}

export interface BasketPrice {
  lines: Record<string, PricedLine>;
  subtotal: number;
  /** All combo savings together */
  saving: number;
  offers: OfferProgress[];
}

const pence = (n: number) => Math.round(n * 100);

/**
 * Splits the items (pence, dearest first) into deal groups of neighbouring items for the lowest total.
 * Returns each group's first item, size and saving.
 */
function bestGroups(prices: number[], deal: ComboDeal) {
  const n = prices.length;
  const sums = [0];
  for (const p of prices) sums.push(sums.at(-1)! + p);
  const options = deal.kind === "price" ? deal.tiers.map((t) => ({ size: t.qty, cost: () => pence(t.price) })) : [
    {
      size: deal.buy + deal.get,
      // The last items in the group are the cheapest, and they're free
      cost: (end: number) => sums[end - deal.get] - sums[end - deal.buy - deal.get],
    },
  ];
  const best = new Array<number>(n + 1).fill(0);
  const choice = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    best[i] = best[i - 1] + prices[i - 1];
    for (const o of options) {
      if (o.size > i) continue;
      const cost = o.cost(i);
      if (cost < sums[i] - sums[i - o.size] && best[i - o.size] + cost < best[i]) {
        best[i] = best[i - o.size] + cost;
        choice[i] = o.size;
      }
    }
  }
  const groups: { start: number; size: number; saving: number }[] = [];
  for (let i = n; i > 0; ) {
    const size = choice[i];
    if (!size) {
      i--;
      continue;
    }
    groups.push({ start: i - size, size, saving: sums[i] - sums[i - size] - (best[i] - best[i - size]) });
    i -= size;
  }
  return groups;
}

function nudgeFor(deal: ComboDeal, count: number, grouped: number) {
  const left = count - grouped;
  if (deal.kind === "free") {
    const size = deal.buy + deal.get;
    const inGroup = count % size;
    if (!inGroup) return null;
    if (inGroup < deal.buy) return `Add ${deal.buy - inGroup} more, then get ${deal.get} free`;
    const free = size - inGroup;
    return free === 1 ? "Add 1 more and it's free" : `Add ${free} more and they're free`;
  }
  if (!left) return null;
  const next = deal.tiers.find((t) => t.qty > left);
  return next ? `Add ${next.qty - left} more to get ${next.qty} for ${money(next.price)}` : null;
}

/** Prices a basket with combo offers and, for lines outside them, wholesale bulk discounts. */
export function priceBasket(lines: BasketLineInput[], offers: ComboOffer[], pricing: BulkPricing | null): BasketPrice {
  const priced: Record<string, PricedLine> = {};
  const discount = new Map<string, number>(); // pence off each line
  const progress: OfferProgress[] = [];

  for (const offer of offers) {
    const mine = lines.filter((l) => offer.productIds.includes(l.id) && l.quantity > 0);
    if (!mine.length) continue;
    // One entry per item, dearest first
    const items = mine
      .flatMap((l) => Array.from({ length: l.quantity }, () => ({ key: l.key, price: pence(l.price) })))
      .sort((a, b) => b.price - a.price);
    const groups = bestGroups(
      items.map((u) => u.price),
      offer.deal,
    );
    let saving = 0;
    let grouped = 0;
    for (const g of groups) {
      const members = items.slice(g.start, g.start + g.size);
      const total = members.reduce((n, u) => n + u.price, 0);
      // Share the saving across the group's items by price, so every line shows a fair price
      let given = 0;
      members.forEach((u, i) => {
        const share = i === members.length - 1 ? g.saving - given : Math.floor((g.saving * u.price) / total);
        given += share;
        discount.set(u.key, (discount.get(u.key) ?? 0) + share);
      });
      saving += g.saving;
      grouped += g.size;
    }
    progress.push({ offer, count: items.length, saving: saving / 100, nudge: nudgeFor(offer.deal, items.length, grouped) });
  }

  for (const l of lines) {
    const offer = offerFor(l.id, offers);
    const full = round2(l.price * l.quantity);
    if (offer) {
      const off = discount.get(l.key) ?? 0;
      priced[l.key] = { total: (pence(l.price) * l.quantity - off) / 100, full, offer, saving: off / 100, tier: null };
    } else {
      priced[l.key] = { total: lineTotal(l, l.quantity, pricing), full, offer: null, saving: 0, tier: wholesaleTier(l, l.quantity, pricing) };
    }
  }

  const subtotal = round2(Object.values(priced).reduce((n, l) => n + l.total, 0));
  return { lines: priced, subtotal, saving: round2(progress.reduce((n, o) => n + o.saving, 0)), offers: progress };
}
