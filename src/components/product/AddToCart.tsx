"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { lineKey, MAX_PER_LINE, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

/** "Add to basket" that becomes a quantity stepper. Sized products link to the product page first. */
export function AddToCart({
  product,
  variant = "card",
  option = null,
  className,
}: {
  product: Product;
  variant?: "card" | "page";
  option?: string | null;
  className?: string;
}) {
  const mounted = useMounted();
  const key = lineKey(product.id, option);
  const line = useCart((s) => s.lines.find((l) => l.key === key));
  const add = useCart((s) => s.add);
  const setQuantity = useCart((s) => s.setQuantity);
  const qty = mounted ? (line?.quantity ?? 0) : 0;
  const max = product.stock ?? MAX_PER_LINE;
  const big = variant === "page";
  const needsSize = Boolean(product.sizes?.length) && !option;

  if (!product.inStock) {
    return (
      <button disabled className={cn("btn w-full bg-surface text-muted", big ? "h-12" : "h-10 text-[14.5px]", className)}>
        Out of stock
      </button>
    );
  }

  if (needsSize) {
    return big ? (
      <button disabled className={cn("btn-primary h-12 w-full text-[16.5px]", className)}>
        Choose a size first
      </button>
    ) : (
      <Link href={`/product/${product.slug}`} className={cn("btn-outline h-10 w-full px-3 text-[14.5px]", className)}>
        Choose size
      </Link>
    );
  }

  if (qty > 0) {
    return (
      <div className={cn("flex w-full items-center justify-between overflow-hidden rounded-lg border border-brand-500 bg-white", big ? "h-12" : "h-10", className)}>
        <button
          aria-label={`Remove one ${product.name}`}
          onClick={() => setQuantity(key, qty - 1)}
          className={cn("grid h-full place-items-center text-brand-600 transition hover:bg-brand-50", big ? "w-12" : "w-10")}
        >
          <Minus className="size-4" />
        </button>
        <span key={qty} className={cn("animate-pop font-bold tabular-nums", big ? "text-base" : "text-sm")} aria-live="polite">
          {qty}
        </span>
        <button
          aria-label={`Add one more ${product.name}`}
          disabled={qty >= max}
          onClick={() => setQuantity(key, qty + 1)}
          className={cn("grid h-full place-items-center bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40", big ? "w-12" : "w-10")}
        >
          <Plus className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => {
        add(product, 1, option);
        toast.success("Added to your basket", {
          description: option ? `${product.name}, ${option}` : product.name,
          action: { label: "View basket", onClick: () => useCart.getState().open() },
        });
      }}
      className={cn("btn-primary w-full", big ? "h-12 text-[16.5px]" : "h-10 px-3 text-[14.5px]", className)}
    >
      <ShoppingBag className={cn("size-4 shrink-0", !big && "hidden sm:block")} />
      Add to basket
    </button>
  );
}
