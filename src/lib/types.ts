/** Who a shoe is made for */
export type Department = "women" | "men";

export type Badge = "wallet-saver" | "price-cutter" | "special-offer";

export interface Product {
  id: number;
  sku: string;
  slug: string;
  name: string;
  price: number;
  /** Original price when the product is on offer */
  regularPrice: number | null;
  categories: string[];
  /** Brand slug (see src/data/brands.json or WooCommerce > Products > Brands) */
  brand: string | null;
  image: string | null;
  images?: string[];
  /** Short caption for photos that are not the exact pack */
  imageNote?: string;
  size: string | null;
  /** Exact stock when known (null = not tracked / hidden by the store) */
  stock: number | null;
  inStock: boolean;
  badges: Badge[];
  offerText: string | null;
  bestBefore: string | null;
  sizes: string[] | null;
  vatIncluded: boolean;
  featured: boolean;
  /** Eligible for bulk-buy pricing (see src/lib/wholesale.ts) */
  wholesale?: boolean;
  department?: Department;
  description?: string;
}

export type BrandGroup = "food" | "kitchen" | "footwear";

export interface Brand {
  slug: string;
  name: string;
  group: BrandGroup;
  blurb: string;
  logo: string | null;
  /** Shown first on the home and brands pages */
  main: boolean;
  count: number;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  count: number;
  image?: string | null;
}

export type SortKey = "popular" | "price-asc" | "price-desc" | "name" | "newest" | "discount";

export interface ProductQuery {
  category?: string;
  search?: string;
  sort?: SortKey;
  deals?: boolean;
  badge?: Badge;
  /** One or more brand slugs */
  brands?: string[];
  wholesale?: boolean;
  department?: Department;
  inStock?: boolean;
  featured?: boolean;
  min?: number;
  max?: number;
  page?: number;
  perPage?: number;
  exclude?: number[];
}

export interface ProductPage {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  image: string | null;
}

export interface CartLine {
  /** Product id, plus the chosen size where there is one */
  key: string;
  id: number;
  option: string | null;
  regularPrice: number | null;
  wholesale: boolean;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  size: string | null;
  category: string;
  quantity: number;
  maxQuantity: number | null;
}
