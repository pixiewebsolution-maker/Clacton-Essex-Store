import "server-only";
import data from "@/data/christmas.json";
import { getProduct } from "./catalog";
import type { Product } from "./types";

/**
 * Plum cakes and other Christmas treats, in the order listed in src/data/christmas.json.
 * Products that are missing or out of stock are left out.
 */
export async function getChristmasProducts(): Promise<Product[]> {
  const found = await Promise.all(data.products.map((slug) => getProduct(slug)));
  return found.filter((p): p is Product => Boolean(p?.inStock));
}

/** True between the dates in src/data/christmas.json. Pass today's UK date. */
export const christmasShowing = (today: string) => today >= data.from && today <= data.until;
