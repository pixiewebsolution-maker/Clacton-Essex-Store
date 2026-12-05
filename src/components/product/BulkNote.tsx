"use client";

import type { ReactNode } from "react";
import type { Product } from "@/lib/types";
import { isWholesale, unitPrice } from "@/lib/wholesale";
import { useBulkPricing } from "@/store/wholesale";
import { formatPrice } from "@/lib/utils";
import { useOfferFor } from "@/components/combos/ComboProvider";

/**
 * Shows the first bulk price to approved wholesale customers. Everyone else sees the usual note.
 * Products in a combo offer don't get bulk discounts as well.
 */
export function BulkNote({ children, ...product }: Pick<Product, "id" | "price" | "regularPrice" | "stock"> & { children: ReactNode }) {
  const pricing = useBulkPricing();
  const offer = useOfferFor(product.id);
  const tier = !offer && isWholesale(product, pricing) ? pricing?.tiers.find((t) => product.stock === null || product.stock >= t.min) : undefined;
  if (!tier) return <>{children}</>;
  return (
    <span className="text-brand-600">
      {formatPrice(unitPrice(product, tier.min, pricing))} each when you buy {tier.min}
    </span>
  );
}
