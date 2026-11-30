"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/types";

type SavedProduct = Pick<Product, "id" | "slug" | "name" | "price" | "regularPrice" | "image" | "size" | "categories" | "inStock" | "badges" | "stock" | "offerText" | "bestBefore" | "sizes" | "vatIncluded" | "featured" | "sku" | "brand" | "wholesale" | "imageNote">;

interface WishlistState {
  items: SavedProduct[];
  toggle: (p: Product) => void;
  has: (id: number) => boolean;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (p) =>
        set((s) =>
          s.items.some((i) => i.id === p.id)
            ? { items: s.items.filter((i) => i.id !== p.id) }
            : {
                items: [
                  {
                    id: p.id, sku: p.sku, slug: p.slug, name: p.name, price: p.price, regularPrice: p.regularPrice,
                    image: p.image, size: p.size, categories: p.categories, inStock: p.inStock, badges: p.badges,
                    stock: p.stock, offerText: p.offerText, bestBefore: p.bestBefore, sizes: p.sizes,
                    vatIncluded: p.vatIncluded, featured: p.featured,
                    brand: p.brand, wholesale: p.wholesale, imageNote: p.imageNote,
                  },
                  ...s.items,
                ],
              },
        ),
      has: (id) => get().items.some((i) => i.id === id),
    }),
    { name: "ces-wishlist" },
  ),
);
