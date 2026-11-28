"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartLine, Product } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

const MAX_PER_LINE = 50;
const cap = (q: number, max: number | null) => Math.max(0, Math.min(q, max ?? MAX_PER_LINE, MAX_PER_LINE));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (product, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.id === product.id);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.id === product.id ? { ...l, quantity: cap(l.quantity + quantity, l.maxQuantity) } : l,
              ),
            };
          }
          const line: CartLine = {
            id: product.id,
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
      setQuantity: (id, quantity) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (l.id === id ? { ...l, quantity: cap(quantity, l.maxQuantity) } : l))
            .filter((l) => l.quantity > 0),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "ces-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) =>
  Math.round(lines.reduce((n, l) => n + l.price * l.quantity, 0) * 100) / 100;
