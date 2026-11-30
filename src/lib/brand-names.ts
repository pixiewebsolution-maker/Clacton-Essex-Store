import brands from "@/data/brands.json";

const names = new Map(brands.map((b) => [b.slug, b.name]));

/** Display name for a brand slug. Brands added only in WooCommerce fall back to a tidied slug. */
export const brandName = (slug: string) =>
  names.get(slug) ?? slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
