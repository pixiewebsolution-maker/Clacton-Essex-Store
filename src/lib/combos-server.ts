import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import sample from "@/data/combos-sample.json";
import type { ComboDeal, ComboOffer } from "./combos";
import { isCurrent } from "./combos";
import { ukDate } from "./today";

/** The WordPress site with wordpress/clacton-combos.php installed. */
const CMS_URL = (process.env.WOOCOMMERCE_URL || process.env.WORDPRESS_URL)?.replace(/\/$/, "");

/** Keeps only well-formed offers, so a mistake in WordPress can't break the basket. */
function clean(raw: unknown): ComboOffer[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((o): ComboOffer[] => {
    if (!o || typeof o !== "object") return [];
    const { id, slug, title, deal, productIds, ends } = o as Record<string, unknown>;
    const d = deal as Record<string, unknown> | undefined;
    let parsed: ComboDeal | null = null;
    if (d?.kind === "price" && Array.isArray(d.tiers)) {
      const tiers = d.tiers
        .map((t: { qty?: unknown; price?: unknown }) => ({ qty: Number(t?.qty), price: Number(t?.price) }))
        .filter((t) => Number.isInteger(t.qty) && t.qty >= 2 && t.qty <= 50 && t.price > 0 && t.price < 10_000)
        .sort((a, b) => a.qty - b.qty);
      if (tiers.length) parsed = { kind: "price", tiers };
    } else if (d?.kind === "free") {
      const buy = Number(d.buy);
      const get = Number(d.get);
      if (Number.isInteger(buy) && Number.isInteger(get) && buy >= 1 && buy <= 20 && get >= 1 && get <= 10) parsed = { kind: "free", buy, get };
    }
    const ids = Array.isArray(productIds) ? productIds.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
    if (!parsed || !ids.length || !Number.isInteger(id) || typeof title !== "string") return [];
    return [
      {
        id: id as number,
        slug: typeof slug === "string" && /^[\w-]+$/.test(slug) ? slug : `offer-${id}`,
        title: title.slice(0, 80),
        deal: parsed,
        productIds: ids,
        ends: typeof ends === "string" && /^\d{4}-\d{2}-\d{2}$/.test(ends) ? ends : null,
      },
    ];
  });
}

/** Each product counts towards the first offer it's in. */
function oneOfferEach(offers: ComboOffer[]) {
  const taken = new Set<number>();
  return offers
    .map((o) => ({ ...o, productIds: o.productIds.filter((id) => !taken.has(id) && taken.add(id)) }))
    .filter((o) => o.productIds.length);
}

async function fetchOffers(): Promise<ComboOffer[]> {
  // Without WordPress, sample offers show while developing, never on the live site.
  if (!CMS_URL) return process.env.NODE_ENV === "development" ? clean(sample) : [];
  const res = await fetch(`${CMS_URL}/wp-json/clacton/v1/combos`, { headers: { Accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`Combo offers ${res.status}`);
  return clean(await res.json());
}

/**
 * Current combo offers for the website. Saving an offer in WordPress refreshes them within seconds.
 * If WordPress can't be reached, no offers are shown.
 */
export async function getComboOffers(): Promise<ComboOffer[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("offers", "products");
  try {
    return oneOfferEach(await fetchOffers());
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    return [];
  }
}

/**
 * Uncached, for checkout. Throws if WordPress can't be reached, so an order is never priced without
 * offers the customer saw.
 */
export async function getComboOffersForCheckout(): Promise<ComboOffer[]> {
  const today = ukDate();
  return oneOfferEach(await fetchOffers()).filter((o) => isCurrent(o, today));
}
