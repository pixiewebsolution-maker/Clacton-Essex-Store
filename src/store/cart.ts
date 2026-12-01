"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartLine, Product } from "@/lib/types";
import { lineTotal, type BulkPricing } from "@/lib/wholesale";
import { round2 } from "@/lib/utils";

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  add: (product: Product, quantity?: number, option?: string | null) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  /** Updates saved prices after the server reports a change */
  reprice: (prices: { id: number; price: number; regularPrice: number | null }[]) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

export const MAX_PER_LINE = 200;
export const lineKey = (id: number, option?: string | null) => (option ? `${id}:${option}` : String(id));
const cap = (q: number, max: number | null) => Math.max(0, Math.min(q, max ?? MAX_PER_LINE, MAX_PER_LINE));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (product, quantity = 1, option = null) =>
        set((s) => {
          const key = lineKey(product.id, option);
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.key === key ? { ...l, quantity: cap(l.quantity + quantity, l.maxQuantity) } : l,
              ),
            };
          }
          const line: CartLine = {
            key,
            id: product.id,
            option,
            regularPrice: product.regularPrice,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.image,
            size: product.size,
            category: product.categories[0] ?? "",
            maxQuantity: product.stock ?? null,
            quantity: cap(quantity, product.stock ?? null),
          };
          return { lines: [...s.lines, line] };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.key === key ? { ...l, quantity: cap(quantity, l.maxQuantity) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      reprice: (prices) =>
        set((s) => ({
          lines: s.lines.map((l) => {
            const p = prices.find((x) => x.id === l.id);
            return p ? { ...l, price: p.price, regularPrice: p.regularPrice } : l;
          }),
        })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "ces-cart",
      version: 2,
      // Older baskets had no sizes or wholesale flags, so start those afresh.
      migrate: () => ({ lines: [] }),
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[], pricing: BulkPricing | null) =>
  round2(lines.reduce((n, l) => n + lineTotal(l, l.quantity, pricing), 0));
