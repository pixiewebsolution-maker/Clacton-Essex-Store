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
  image: string | null;
  images?: string[];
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
  description?: string;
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
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  size: string | null;
  category: string;
  quantity: number;
  maxQuantity: number | null;
}
