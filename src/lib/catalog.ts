import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Brand, Category, Post, Product, ProductPage, ProductQuery } from "./types";
import * as woo from "./woocommerce";
import * as local from "./local-catalog";

/**
 * Single entry point for catalogue data. Every read is cached with `use cache` and tagged,
 * so a WooCommerce webhook hitting /api/revalidate refreshes the storefront within seconds
 * while visitors are always served instantly from cache.
 */

export const dataSource = woo.wooEnabled ? "woocommerce" : "local";

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  if (!woo.wooEnabled) return local.localCategories();
  return (await woo.wooCategories()).map(({ slug, name, description, count, image }) => ({ slug, name, description, count, image }));
}

export async function getCategory(slug: string): Promise<Category | null> {
  const cats = await getCategories();
  return cats.find((c) => c.slug === slug) ?? null;
}

/** Pass a listing's filters to count only matching products. WooCommerce always returns shop-wide counts. */
export async function getBrands(scope: ProductQuery = {}): Promise<Brand[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("brands", "products");
  return woo.wooEnabled ? woo.wooBrands() : local.localBrands(scope);
}

export async function getBrand(slug: string): Promise<Brand | null> {
  return (await getBrands()).find((b) => b.slug === slug) ?? null;
}

export async function getProducts(query: ProductQuery = {}): Promise<ProductPage> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return woo.wooEnabled ? woo.wooProducts(query) : local.localProducts(query);
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);
  return woo.wooEnabled ? woo.wooProduct(slug) : local.localProduct(slug);
}

/** Uncached on purpose: used at checkout to re-price the basket from the source of truth. */
export async function getProductsForCheckout(ids: number[]): Promise<Product[]> {
  return woo.wooEnabled ? woo.wooProductsByIds(ids) : local.localProductsByIds(ids);
}

export async function getRelatedProducts(product: Product, limit = 8): Promise<Product[]> {
  const { items } = await getProducts({
    category: product.categories[0],
    perPage: limit,
    exclude: [product.id],
    inStock: true,
  });
  return items;
}

export async function getStaticProductSlugs(limit = 60): Promise<string[]> {
  if (!woo.wooEnabled) return local.localSlugs(limit);
  const { items } = await getProducts({ perPage: Math.min(limit, 100) });
  return items.map((p) => p.slug);
}

export async function getPosts(limit = 9): Promise<Post[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  if (!woo.wpEnabled) return [];
  try {
    return await woo.wpPosts(limit);
  } catch {
    return [];
  }
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post:${slug}`);
  if (!woo.wpEnabled) return null;
  return woo.wpPost(slug);
}
