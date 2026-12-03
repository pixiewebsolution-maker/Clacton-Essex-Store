import "server-only";
import data from "@/data/catalog.json";
import brandData from "@/data/brands.json";
import sampleDates from "@/data/sample-dates.json";
import showcaseData from "@/data/showcase.json";
import type { Brand, Category, Product, ProductDates, ProductPage, ProductQuery } from "./types";
import { enjoySoonDays } from "./product-dates";
import { discountPercent, unsplash } from "./utils";

/**
 * Local catalogue generated from the store's product sheet (npm run import:csv).
 * Used automatically while WOOCOMMERCE_URL is not configured, so the storefront
 * can be designed, demoed and tested before WordPress is live.
 *
 * The curated products in src/data/showcase.json are listed with checked names, descriptions and photos. Every
 * other product is listed once it has the shop's own photo (npm run photos). Set LOCAL_CATALOG=full to list
 * everything in the sheet, photo or not.
 */
interface Curated {
  slug: string;
  name: string;
  description: string;
  /** "/products/..." or "unsplash:photo-..." */
  image: string;
  note?: string;
  size?: string;
  badges?: Product["badges"];
  department?: Product["department"];
  featured?: boolean;
}

const SHOW_ALL = process.env.LOCAL_CATALOG === "full";
const order = new Map((showcaseData as Curated[]).map((c, i) => [c.slug, i]));
const curated = new Map((showcaseData as Curated[]).map((c) => [c.slug, c]));

/**
 * Made-up dates for previewing the design while developing. They're never used on the live site,
 * because a wrong use by date could be dangerous. The checkout uses them too, so its date check can be tested.
 */
const samples: Record<string, ProductDates | undefined> = process.env.NODE_ENV === "development" ? sampleDates : {};

type SheetProduct = Omit<Product, "dates"> & { bestBefore: string | null };

/** The categories shown on the site. Products in other sheet categories (frozen, household) aren't listed. */
const SHOWN = new Set(["rice", "atta-flours", "breakfast", "spices-masalas", "pulses-dals", "snacks-sweets", "pickles", "oil-ghee", "pantry", "fish-meat", "kitchenware", "footwear"]);

const products: Product[] = (data.products as SheetProduct[]).flatMap(({ bestBefore, ...sheet }) => {
  if (!SHOWN.has(sheet.categories[0])) return [];
  const sample = samples[sheet.slug];
  const p: Product = { ...sheet, dates: sample ? { ...sample, sample: true } : bestBefore ? { bestBefore } : undefined };
  const c = curated.get(p.slug);
  // Products without hand-checked details are listed when they have the shop's own photo.
  if (!c) return SHOW_ALL || p.image ? [{ ...p, images: p.image ? [p.image] : [] }] : [];
  const image = c.image.startsWith("unsplash:") ? unsplash(c.image.slice(9), 900, 900) : c.image;
  return [
    {
      ...p,
      name: c.name,
      description: c.description,
      image,
      images: [image],
      imageNote: c.note,
      size: c.size ?? p.size,
      badges: c.badges ?? p.badges,
      department: c.department,
      featured: Boolean(c.featured),
    },
  ];
});

const categories: Category[] = (data.categories as Category[])
  .map((c) => ({ ...c, count: products.filter((p) => p.categories.includes(c.slug)).length }))
  .filter((c) => c.count > 0);

/** Every brand in the registry, with the number of products matching the given filters. */
export function localBrands(scope: ProductQuery = {}): Brand[] {
  const pool = filterProducts({ ...scope, brands: undefined }).list;
  return (brandData as (Omit<Brand, "count"> & { match: string })[]).map(({ match: _match, ...b }) => ({
    ...b,
    count: pool.filter((p) => p.brand === b.slug).length,
  }));
}

export const localCategories = () => categories;

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ");

/** Other spellings customers may search for. */
const ALIASES: Record<string, string> = { sreeram: "shree ram shreeram" };

function score(p: Product, terms: string[]) {
  const name = norm(`${p.name} ${p.brand ?? ""} ${ALIASES[p.brand ?? ""] ?? ""}`);
  let s = 0;
  for (const t of terms) {
    if (!name.includes(t)) {
      if (!p.categories.some((c) => c.includes(t))) return 0;
      s += 1;
    } else s += name.startsWith(t) ? 4 : new RegExp(`\\b${t}`).test(name) ? 3 : 2;
  }
  return s;
}

function filterProducts(q: ProductQuery) {
  let list = products.slice();

  if (q.category) list = list.filter((p) => p.categories.includes(q.category!));
  if (q.deals) list = list.filter((p) => p.regularPrice || p.badges.length);
  if (q.badge) list = list.filter((p) => p.badges.includes(q.badge!));
  if (q.brands?.length) list = list.filter((p) => p.brand && q.brands!.includes(p.brand));
  if (q.ids) list = list.filter((p) => q.ids!.includes(p.id));
  if (q.department) list = list.filter((p) => p.department === q.department);
  if (q.inStock) list = list.filter((p) => p.inStock);
  if (q.soonFrom) list = list.filter((p) => p.inStock && enjoySoonDays(p.dates, q.soonFrom!) !== null);
  if (q.featured) list = list.filter((p) => p.featured);
  if (q.min !== undefined) list = list.filter((p) => p.price >= q.min!);
  if (q.max !== undefined) list = list.filter((p) => p.price <= q.max!);
  if (q.exclude?.length) list = list.filter((p) => !q.exclude!.includes(p.id));

  let scores: Map<number, number> | null = null;
  if (q.search?.trim()) {
    const terms = norm(q.search).split(/\s+/).filter(Boolean);
    scores = new Map(list.map((p) => [p.id, score(p, terms)]));
    list = list.filter((p) => scores!.get(p.id)! > 0);
  }
  return { list, scores };
}

export function localProducts(q: ProductQuery): ProductPage {
  const page = q.page ?? 1;
  const perPage = q.perPage ?? 24;
  const { list, scores } = filterProducts(q);

  // Curated order first, then whatever is best stocked.
  const popularity = (p: Product) => (p.featured ? 1000 : 0) + (p.inStock ? 100 : 0) + (order.has(p.slug) ? 1 - order.get(p.slug)! / order.size : 0);
  switch (q.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      list.sort((a, b) => b.id - a.id);
      break;
    case "soonest": {
      const days = (p: Product) => (q.soonFrom ? enjoySoonDays(p.dates, q.soonFrom) : null) ?? Infinity;
      list.sort((a, b) => (days(a) === days(b) ? popularity(b) - popularity(a) : days(a) - days(b)));
      break;
    }
    case "discount":
      list.sort(
        (a, b) => discountPercent(b.price, b.regularPrice) - discountPercent(a.price, a.regularPrice) || popularity(b) - popularity(a),
      );
      break;
    default:
      list.sort((a, b) => (scores ? scores.get(b.id)! - scores.get(a.id)! : 0) || popularity(b) - popularity(a));
  }

  const total = list.length;
  return {
    items: list.slice((page - 1) * perPage, page * perPage),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export const localProduct = (slug: string) => products.find((p) => p.slug === slug) ?? null;
export const localProductsByIds = (ids: number[]) => products.filter((p) => ids.includes(p.id));
export const localSlugs = (limit: number) =>
  localProducts({ sort: "popular", perPage: limit }).items.map((p) => p.slug);
