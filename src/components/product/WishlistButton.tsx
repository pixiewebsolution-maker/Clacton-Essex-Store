"use client";

import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useWishlist } from "@/store/wishlist";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export function WishlistButton({ product, className, withLabel }: { product: Product; className?: string; withLabel?: boolean }) {
  const mounted = useMounted();
  const saved = useWishlist((s) => s.items.some((i) => i.id === product.id)) && mounted;
  const toggle = useWishlist((s) => s.toggle);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle(product);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Remove from favourites" : "Save to favourites"}
      className={cn(withLabel ? "btn-outline h-12 px-5" : "grid size-8 place-items-center rounded-full bg-white transition hover:bg-brand-50", className)}
    >
      <Heart className={cn("size-[18px] transition", saved ? "fill-sale text-sale" : "text-ink/70")} />
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
