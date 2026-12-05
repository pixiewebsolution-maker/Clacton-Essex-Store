"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { isWholesale, unitPrice, type BulkPricing } from "@/lib/wholesale";
import { useBulkPricing } from "@/store/wholesale";
import { lineKey, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { cn, formatPrice } from "@/lib/utils";
import { useOfferFor } from "@/components/combos/ComboProvider";
import { AddToCart } from "./AddToCart";
import { WishlistButton } from "./WishlistButton";

/** Product page controls: size choice, bulk-buy prices, add to basket and save. */
export function BuyBox({ product }: { product: Product }) {
  const [size, setSize] = useState<string | null>(null);
  const pricing = useBulkPricing();
  // Products in a combo offer don't get bulk discounts as well
  const offer = useOfferFor(product.id);
  return (
    <div className="mt-5">
      {product.sizes?.length ? (
        <fieldset className="mb-5">
          <legend className="text-sm font-bold">Choose a size</legend>
          <p className="mt-0.5 text-xs text-muted">Size labels as supplied by the brand. Message us if you would like help with fit.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => setSize(s)}
                className={cn("chip", size === s && "chip-active ring-1 ring-brand-500")}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {pricing && !offer && isWholesale(product, pricing) && product.inStock && <BulkPrices product={product} pricing={pricing} />}

      <div className="flex gap-3">
        <AddToCart product={product} option={size} variant="page" className="flex-1" />
        <WishlistButton product={product} withLabel />
      </div>
    </div>
  );
}

function BulkPrices({ product, pricing }: { product: Product; pricing: BulkPricing }) {
  const mounted = useMounted();
  const key = lineKey(product.id);
  const qty = useCart((s) => s.lines.find((l) => l.key === key)?.quantity ?? 0);
  const { add, setQuantity } = useCart.getState();
  const current = mounted ? qty : 0;
  const tiers = pricing.tiers.filter((t) => product.stock === null || product.stock >= t.min);
  if (!tiers.length) return null;

  return (
    <div className="mb-5">
      <p className="text-sm font-bold">Your wholesale prices</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {tiers.map((t, i) => {
          const next = tiers[i + 1];
          const active = current >= t.min && (!next || current < next.min);
          return (
            <button
              key={t.min}
              type="button"
              aria-pressed={active}
              onClick={() => (current ? setQuantity(key, t.min) : add(product, t.min))}
              className={cn(
                "rounded-lg border px-3 py-2.5 text-left transition",
                active ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-line hover:border-brand-300",
              )}
            >
              <span className="block text-xs font-semibold text-muted">{t.min} or more</span>
              <span className="block text-base font-bold tabular-nums">{formatPrice(unitPrice(product, t.min, pricing))} each</span>
              <span className="block text-xs font-bold text-brand-600">Save {t.off}%</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">Choose an option to put that many in your basket.</p>
    </div>
  );
}
