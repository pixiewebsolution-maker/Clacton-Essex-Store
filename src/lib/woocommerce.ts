import "server-only";
import brandData from "@/data/brands.json";
import type { Badge, Brand, BrandGroup, Category, Post, Product, ProductPage, ProductQuery } from "./types";
import { stripHtml } from "./utils";

/**
 * Headless WordPress + WooCommerce client.
 *
 * - Catalogue reads use the public WooCommerce **Store API** (/wc/store/v1), no keys needed.
 * - Order creation uses the authenticated **REST API v3** (/wc/v3) with consumer key/secret,
 *   called only from server code so the keys never reach the browser.
 * - Editorial content (recipes / blog) comes from the core WordPress REST API (/wp/v2).
 */
const WC_URL = process.env.WOOCOMMERCE_URL?.replace(/\/$/, "");
const WP_URL = (process.env.WORDPRESS_URL ?? process.env.WOOCOMMERCE_URL)?.replace(/\/$/, "");

export const wooEnabled = Boolean(WC_URL);
export const wpEnabled = Boolean(WP_URL);
export const wooOrdersEnabled = Boolean(
  WC_URL && process.env.WOOCOMMERCE_CONSUMER_KEY && process.env.WOOCOMMERCE_CONSUMER_SECRET,
);

/* ------------------------------------------------------------------ */
/* Store API types (subset we use)                                     */
/* ------------------------------------------------------------------ */
interface StoreImage {
  id: number;
  src: string;
  thumbnail: string;
  alt: string;
}
interface StoreTerm {
  id: number;
  name: string;
  slug: string;
}
interface StoreProduct {
  id: number;
  name: string;
  slug: string;
  sku: string;
  short_description: string;
  description: string;
  on_sale: boolean;
  prices: { price: string; regular_price: string; sale_price: string; currency_minor_unit: number };
  images: StoreImage[];
  categories: StoreTerm[];
  tags: StoreTerm[];
  /** Built-in WooCommerce brands */
  brands?: StoreTerm[];
  attributes: { name: string; terms: { name: string }[] }[];
  is_in_stock: boolean;
  is_purchasable: boolean;
  low_stock_remaining: number | null;
}
interface StoreCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  parent: number;
  count: number;
  image: StoreImage | null;
}

const BADGES: Badge[] = ["wallet-saver", "price-cutter", "special-offer"];

async function storeGet<T>(path: string, params: Record<string, string | number | boolean | undefined | string[]> = {}) {
  const url = new URL(`${WC_URL}/wp-json/wc/store/v1${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "") continue;
    if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(`${k}[]`, x));
    else url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`WooCommerce Store API ${res.status} on ${path}`);
  return {
    data: (await res.json()) as T,
    total: Number(res.headers.get("x-wp-total") ?? 0),
    totalPages: Number(res.headers.get("x-wp-totalpages") ?? 1),
  };
}

function parseShortDescription(html: string) {
  const text = stripHtml(html);
  const bestBefore = text.match(/best before:?\s*([^.|]+(?:\.\d+)?)/i)?.[1]?.trim() ?? null;
  const offerText = text.match(/(\d+ \+ \d+ offer pack(?:, £[\d.]+)?)/i)?.[1]?.trim() ?? null;
  return { bestBefore, offerText };
}

function mapProduct(p: StoreProduct): Product {
  const unit = 10 ** (p.prices.currency_minor_unit ?? 2);
  const price = Number(p.prices.price) / unit;
  const regular = Number(p.prices.regular_price) / unit;
  const { bestBefore, offerText } = parseShortDescription(p.short_description ?? "");
  const attr = (name: string) => p.attributes?.find((a) => a.name.toLowerCase() === name)?.terms ?? [];
  const sizes = attr("size").map((t) => t.name);
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    name: stripHtml(p.name),
    price,
    regularPrice: p.on_sale && regular > price ? regular : null,
    categories: p.categories.map((c) => c.slug),
    brand: p.brands?.[0]?.slug ?? null,
    department: p.tags.some((t) => t.slug === "womens") ? "women" : p.tags.some((t) => t.slug === "mens") ? "men" : undefined,
    image: p.images[0]?.src ?? null,
    images: p.images.map((i) => i.src),
    size: attr("pack size")[0]?.name ?? null,
    stock: p.low_stock_remaining,
    inStock: p.is_in_stock && p.is_purchasable,
    badges: p.tags.map((t) => t.slug).filter((s): s is Badge => BADGES.includes(s as Badge)),
    offerText,
    // TODO: add the manufactured, use by and best before dates here once they're set up in WordPress
    dates: bestBefore ? { bestBefore } : undefined,
    sizes: sizes.length ? sizes : null,
    vatIncluded: false,
    featured: false,
    description: p.description,
  };
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */
export async function wooCategories(): Promise<(Category & { id: number })[]> {
  const { data } = await storeGet<StoreCategory[]>("/products/categories");
  return data
    .filter((c) => c.count > 0 && c.slug !== "uncategorized")
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: stripHtml(c.name),
      description: stripHtml(c.description),
      count: c.count,
      image: c.image?.src ?? null,
    }));
}

/** Brands from WooCommerce, filled in with our own logo, group and summary where WordPress has none. */
export async function wooBrands(): Promise<Brand[]> {
  const { data } = await storeGet<(StoreTerm & { count: number; description: string; image: StoreImage | null })[]>("/products/brands", {
    hide_empty: false,
    per_page: 100,
  });
  const live = new Map(data.map((b) => [b.slug, b]));
  const known = (brandData as (Omit<Brand, "count"> & { match: string })[]).map(({ match: _match, ...b }) => {
    const w = live.get(b.slug);
    live.delete(b.slug);
    return { ...b, name: w ? stripHtml(w.name) : b.name, blurb: stripHtml(w?.description ?? "") || b.blurb, logo: w?.image?.src ?? b.logo, count: w?.count ?? 0 };
  });
  const extra = [...live.values()].map((w) => ({
    slug: w.slug,
    name: stripHtml(w.name),
    group: "food" as BrandGroup,
    blurb: stripHtml(w.description),
    logo: w.image?.src ?? null,
    main: false,
    count: w.count,
  }));
  return [...known, ...extra];
}

async function tagId(slug: string) {
  const { data } = await storeGet<(StoreTerm & { count: number })[]>("/products/tags", { per_page: 100 });
  return data.find((t) => t.slug === slug)?.id;
}

const SORTS: Record<string, { orderby: string; order: "asc" | "desc" }> = {
  popular: { orderby: "popularity", order: "desc" },
  "price-asc": { orderby: "price", order: "asc" },
  "price-desc": { orderby: "price", order: "desc" },
  name: { orderby: "title", order: "asc" },
  newest: { orderby: "date", order: "desc" },
  discount: { orderby: "popularity", order: "desc" },
};

export async function wooProducts(q: ProductQuery): Promise<ProductPage> {
  const page = q.page ?? 1;
  const perPage = q.perPage ?? 24;
  let category: string | undefined;
  if (q.category) {
    const cats = await wooCategories();
    const match = cats.find((c) => c.slug === q.category);
    if (!match) return { items: [], total: 0, page, totalPages: 0 };
    category = String(match.id);
  }
  // TODO: filter and sort by date here once the dates are set up in WordPress. Until then, "Enjoy soon" stays hidden.
  if (q.soonFrom) return { items: [], total: 0, page, totalPages: 0 };
  if (q.ids && !q.ids.length) return { items: [], total: 0, page, totalPages: 0 };
  const tagSlug = q.department ? { women: "womens", men: "mens" }[q.department] : q.badge;
  const tag = tagSlug ? await tagId(tagSlug) : undefined;
  if (tagSlug && !tag) return { items: [], total: 0, page, totalPages: 0 };
  const sort = SORTS[q.sort ?? "popular"];

  const { data, total, totalPages } = await storeGet<StoreProduct[]>("/products", {
    page,
    per_page: perPage,
    category,
    tag: tag ? String(tag) : undefined,
    brand: q.brands?.length ? q.brands.join(",") : undefined,
    search: q.search,
    on_sale: q.deals || q.sort === "discount" ? true : undefined,
    featured: q.featured ? true : undefined,
    stock_status: q.inStock ? ["instock"] : undefined,
    min_price: q.min !== undefined ? Math.round(q.min * 100) : undefined,
    max_price: q.max !== undefined ? Math.round(q.max * 100) : undefined,
    include: q.ids?.map(String),
    exclude: q.exclude?.map(String),
    orderby: sort.orderby,
    order: sort.order,
  });
  return { items: data.map(mapProduct), total, page, totalPages };
}

export async function wooProduct(slug: string): Promise<Product | null> {
  const { data } = await storeGet<StoreProduct[]>("/products", { slug });
  return data[0] ? mapProduct(data[0]) : null;
}

export async function wooProductsByIds(ids: number[]): Promise<Product[]> {
  if (!ids.length) return [];
  const { data } = await storeGet<StoreProduct[]>("/products", { include: ids.map(String), per_page: 100 });
  return data.map(mapProduct);
}

/* ------------------------------------------------------------------ */
/* Orders (REST API v3, server only)                                   */
/* ------------------------------------------------------------------ */
function restHeaders() {
  const token = Buffer.from(
    `${process.env.WOOCOMMERCE_CONSUMER_KEY}:${process.env.WOOCOMMERCE_CONSUMER_SECRET}`,
  ).toString("base64");
  return { Authorization: `Basic ${token}`, "Content-Type": "application/json", Accept: "application/json" };
}

export interface WooOrderInput {
  /** Links the order to a logged-in wholesale customer */
  customer_id?: number;
  payment_method: string;
  payment_method_title: string;
  set_paid: boolean;
  status?: string;
  billing: Record<string, string>;
  shipping: Record<string, string>;
  /** subtotal and total are only sent for discounted lines (wholesale or combo offers), to record the price paid */
  line_items: {
    product_id: number;
    quantity: number;
    subtotal?: string;
    total?: string;
    meta_data?: { key: string; value: string }[];
  }[];
  shipping_lines: { method_id: string; method_title: string; total: string }[];
  customer_note?: string;
  meta_data?: { key: string; value: string }[];
}

export async function wooCreateOrder(order: WooOrderInput): Promise<{ id: number; number: string; order_key: string; total: string }> {
  const res = await fetch(`${WC_URL}/wp-json/wc/v3/orders`, {
    method: "POST",
    headers: restHeaders(),
    body: JSON.stringify(order),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`WooCommerce order failed (${res.status}): ${await res.text()}`);
  return res.json();
}

export async function wooUpdateOrder(id: number | string, patch: Record<string, unknown>) {
  const res = await fetch(`${WC_URL}/wp-json/wc/v3/orders/${id}`, {
    method: "PUT",
    headers: restHeaders(),
    body: JSON.stringify(patch),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`WooCommerce order update failed (${res.status})`);
  return res.json();
}

/* ------------------------------------------------------------------ */
/* WordPress content                                                   */
/* ------------------------------------------------------------------ */
interface WpPost {
  slug: string;
  date: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  _embedded?: { "wp:featuredmedia"?: { source_url: string }[] };
}

const mapPost = (p: WpPost): Post => ({
  slug: p.slug,
  title: stripHtml(p.title.rendered),
  excerpt: stripHtml(p.excerpt.rendered),
  content: p.content.rendered,
  date: p.date,
  image: p._embedded?.["wp:featuredmedia"]?.[0]?.source_url ?? null,
});

export async function wpPosts(perPage = 9): Promise<Post[]> {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?_embed=wp:featuredmedia&per_page=${perPage}`);
  if (!res.ok) throw new Error(`WordPress posts ${res.status}`);
  return ((await res.json()) as WpPost[]).map(mapPost);
}

export async function wpPost(slug: string): Promise<Post | null> {
  const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?_embed=wp:featuredmedia&slug=${encodeURIComponent(slug)}`);
  if (!res.ok) throw new Error(`WordPress post ${res.status}`);
  const [p] = (await res.json()) as WpPost[];
  return p ? mapPost(p) : null;
}
