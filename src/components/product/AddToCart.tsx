"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

/** "Add to Cart" that turns into a quantity stepper once the item is in the basket. */
export function AddToCart({ product, variant = "card", className }: { product: Product; variant?: "card" | "page"; className?: string }) {
  const mounted = useMounted();
  const line = useCart((s) => s.lines.find((l) => l.id === product.id));
  const add = useCart((s) => s.add);
  const setQuantity = useCart((s) => s.setQuantity);
  const qty = mounted ? (line?.quantity ?? 0) : 0;
  const max = product.stock ?? 50;
  const big = variant === "page";

  if (!product.inStock) {
    return (
      <button disabled className={cn("btn w-full bg-surface text-muted", big ? "h-12" : "h-9 text-[13px]", className)}>
        Out of stock
      </button>
    );
  }

  if (qty > 0) {
    return (
      <div className={cn("flex items-center justify-between rounded-lg border border-brand-500 bg-white", big ? "h-12" : "h-9", className)}>
        <button
          aria-label="Decrease quantity"
          onClick={() => setQuantity(product.id, qty - 1)}
          className={cn("grid h-full place-items-center text-brand-600 transition hover:bg-brand-50", big ? "w-12" : "w-9")}
        >
          <Minus className="size-4" />
        </button>
        <span key={qty} className={cn("animate-pop font-bold tabular-nums", big ? "text-base" : "text-sm")} aria-live="polite">
          {qty}
        </span>
        <button
          aria-label="Increase quantity"
          disabled={qty >= max}
          onClick={() => setQuantity(product.id, qty + 1)}
          className={cn("grid h-full place-items-center bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40", big ? "w-12 rounded-r-[7px]" : "w-9 rounded-r-[7px]")}
        >
          <Plus className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => {
        add(product);
        toast.success(`${product.name} added to your basket`, {
          action: { label: "View basket", onClick: () => useCart.getState().open() },
        });
      }}
      className={cn(big ? "btn-primary h-12 w-full text-[15px]" : "btn-soft h-9 w-full text-[13px]", className)}
    >
      <ShoppingBag className="size-4" />
      Add to Cart
    </button>
  );
}
