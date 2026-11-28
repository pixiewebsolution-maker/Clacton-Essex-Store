import "server-only";
import data from "@/data/catalog.json";
import type { Category, Product, ProductPage, ProductQuery } from "./types";
import { discountPercent, unsplash } from "./utils";
import { SHOWCASE } from "@/data/showcase";

/**
 * Local catalogue generated from the store's CSV (npm run import:csv).
 * Used automatically while WOOCOMMERCE_URL is not configured, so the storefront
 * can be designed, demoed and tested before WordPress is live.
 * By default only the 20 showcase products (src/data/showcase.ts) are listed.
 */
const SHOW_ALL = process.env.LOCAL_CATALOG === "full";

const products: Product[] = SHOW_ALL
  ? (data.products as Product[])
  : (data.products as Product[])
      .filter((p) => SHOWCASE[p.slug])
      .map((p) => {
        const image = unsplash(SHOWCASE[p.slug], 800, 800);
        return { ...p, image, images: [image] };
      });

const categories: Category[] = (data.categories as Category[])
  .map((c) => ({ ...c, count: products.filter((p) => p.categories.includes(c.slug)).length }))
  .filter((c) => c.count > 0);

export const localCategories = () => categories;

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ");

function score(p: Product, terms: string[]) {
  const name = norm(p.name);
  let s = 0;
  for (const t of terms) {
    if (!name.includes(t)) {
      if (!p.categories.some((c) => c.includes(t))) return 0;
      s += 1;
    } else s += name.startsWith(t) ? 4 : new RegExp(`\\b${t}`).test(name) ? 3 : 2;
  }
  return s;
}

export function localProducts(q: ProductQuery): ProductPage {
  const page = q.page ?? 1;
  const perPage = q.perPage ?? 24;
  let list = products.slice();

  if (q.category) list = list.filter((p) => p.categories.includes(q.category!));
  if (q.deals) list = list.filter((p) => p.regularPrice || p.badges.length);
  if (q.badge) list = list.filter((p) => p.badges.includes(q.badge!));
  if (q.inStock) list = list.filter((p) => p.inStock);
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

  const popularity = (p: Product) => (p.featured ? 1000 : 0) + (p.inStock ? 100 : 0) + (p.stock ?? 5);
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
