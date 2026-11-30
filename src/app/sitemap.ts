import type { MetadataRoute } from "next";
import { getBrands, getCategories, getProducts } from "@/lib/catalog";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, brands, first] = await Promise.all([getCategories(), getBrands(), getProducts({ perPage: 100, page: 1 })]);
  const pages = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) => getProducts({ perPage: 100, page: i + 2 })),
  );
  const products = [first, ...pages].flatMap((p) => p.items);
  const staticRoutes = ["", "/shop", "/brands", "/wholesale", "/deals", "/recipes", "/about", "/contact"];
  return [
    ...staticRoutes.map((r) => ({ url: `${site.url}${r}`, changeFrequency: "daily" as const, priority: r === "" ? 1 : 0.8 })),
    ...categories.map((c) => ({ url: `${site.url}/category/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...brands.filter((b) => b.count > 0).map((b) => ({ url: `${site.url}/brands/${b.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: `${site.url}/product/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
