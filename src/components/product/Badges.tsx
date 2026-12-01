import type { Product } from "@/lib/types";
import { cn, discountPercent } from "@/lib/utils";

/** One small tag in the corner of a product: the discount if there is one, otherwise the offer type. */
export function ProductBadges({ product, className }: { product: Pick<Product, "badges" | "price" | "regularPrice">; className?: string }) {
  const pct = discountPercent(product.price, product.regularPrice);
  let label: string | null = null;
  let tone = "bg-sale text-white";
  if (pct > 0) label = `${pct}% OFF`;
  else if (product.badges.includes("wallet-saver")) {
    label = "Wallet Saver";
    tone = "bg-brand-100 text-brand-700";
  } else if (product.badges.includes("price-cutter")) label = "Price Cutter";
  else if (product.badges.includes("special-offer")) {
    label = "Offer";
    tone = "bg-brand-500 text-white";
  }
  if (!label) return null;
  return <span className={cn("inline-block rounded-md px-2 py-1 text-[13.5px] leading-none font-bold", tone, className)}>{label}</span>;
}
