"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { cartCount, cartSubtotal, useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useBulkPricing } from "@/store/wholesale";
import { useMounted } from "@/lib/use-mounted";
import { formatPrice } from "@/lib/utils";

function Dot({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span key={n} className="absolute -top-1 -right-1 grid min-w-[18px] animate-pop place-items-center rounded-full bg-brand-100 px-1 text-[12px] font-bold text-brand-800 ring-2 ring-white">
      {n}
    </span>
  );
}

export function HeaderActions() {
  const mounted = useMounted();
  const pricing = useBulkPricing();
  const lines = useCart((s) => s.lines);
  const open = useCart((s) => s.open);
  const saved = useWishlist((s) => s.items.length);
  const count = mounted ? cartCount(lines) : 0;
  const total = mounted ? cartSubtotal(lines, pricing) : 0;

  return (
    <div className="flex items-center justify-end gap-2 lg:gap-3">
      <Link href="/wishlist" aria-label="Favourites" className="relative hidden size-10 sm:grid place-items-center rounded-lg border border-line text-ink transition hover:border-brand-300 hover:text-brand-600">
        <Heart className="size-5" />
        <Dot n={mounted ? saved : 0} />
      </Link>
      <button onClick={open} aria-label={`Basket, ${count} ${count === 1 ? "item" : "items"}`} className="relative grid size-10 place-items-center rounded-lg border border-line text-ink transition hover:border-brand-300 hover:text-brand-600 sm:hidden">
        <ShoppingBag className="size-5" />
        <Dot n={count} />
      </button>
      <button onClick={open} className="btn-primary relative hidden h-10 px-4 sm:inline-flex" aria-label={`Basket, ${count} ${count === 1 ? "item" : "items"}`}>
        <ShoppingBag className="size-[18px]" />
        <span className="tabular-nums">{formatPrice(total)}</span>
        <Dot n={count} />
      </button>
    </div>
  );
}
