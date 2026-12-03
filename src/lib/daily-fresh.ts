import "server-only";
import data from "@/data/daily-fresh.json";
import { getProduct } from "./catalog";
import type { Product } from "./types";

/** The home page's "Daily fresh" products, in the order listed in src/data/daily-fresh.json. Out of stock ones are left out. */
export async function getDailyFreshProducts(): Promise<Product[]> {
  const found = await Promise.all(data.products.map((slug) => getProduct(slug)));
  return found.filter((p): p is Product => Boolean(p?.inStock));
}
