import type { Badge, ProductQuery, SortKey } from "./types";

export type SearchParams = Record<string, string | string[] | undefined>;

const SORTS: SortKey[] = ["popular", "price-asc", "price-desc", "name", "newest", "discount"];
const BADGES: Badge[] = ["wallet-saver", "price-cutter", "special-offer"];
export const PER_PAGE = 24;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** ?brand=ajmi,periyar */
export const selectedBrands = (sp: SearchParams) =>
  (one(sp.brand) ?? "")
    .split(",")
    .filter((b) => /^[a-z0-9-]{1,60}$/.test(b))
    .slice(0, 20);

export function parseQuery(sp: SearchParams, base: ProductQuery = {}): ProductQuery {
  const sort = one(sp.sort) as SortKey | undefined;
  const badge = one(sp.badge) as Badge | undefined;
  const page = Math.max(1, Math.min(500, parseInt(one(sp.page) ?? "1", 10) || 1));
  const num = (v?: string) => (v && !Number.isNaN(Number(v)) ? Number(v) : undefined);
  return {
    ...base,
    search: one(sp.q)?.trim().slice(0, 80) || base.search,
    sort: sort && SORTS.includes(sort) ? sort : (base.sort ?? "popular"),
    badge: badge && BADGES.includes(badge) ? badge : base.badge,
    brands: base.brands ?? (selectedBrands(sp).length ? selectedBrands(sp) : undefined),
    department: one(sp.for) === "women" || one(sp.for) === "men" ? (one(sp.for) as "women" | "men") : base.department,
    inStock: one(sp.stock) === "1" || base.inStock,
    deals: one(sp.deals) === "1" || base.deals,
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    page,
    perPage: PER_PAGE,
  };
}

/** Build a listing URL keeping current filters, applying overrides (null removes a key). */
export function hrefWith(path: string, sp: SearchParams, overrides: Record<string, string | null>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    const val = one(v);
    if (val) params.set(k, val);
  }
  for (const [k, v] of Object.entries(overrides)) {
    if (v === null) params.delete(k);
    else params.set(k, v);
  }
  if (!("page" in overrides)) params.delete("page");
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "popular", label: "Most popular" },
  { value: "discount", label: "Biggest savings" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A to Z" },
  { value: "newest", label: "Newest" },
];
