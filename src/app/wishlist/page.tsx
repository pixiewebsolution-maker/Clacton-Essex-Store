"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/store/wishlist";
import { useMounted } from "@/lib/use-mounted";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/PageHeader";

export default function WishlistPage() {
  const mounted = useMounted();
  const items = useWishlist((s) => s.items);
  return (
    <section className="container-x pt-8">
      <Breadcrumbs items={[{ label: "Favourites" }]} />
      <h1 className="mt-4 text-[34px] font-bold sm:text-[44px]">Your favourites</h1>
      <p className="mt-1 text-muted">Saved on this device, so your regular shop is always one tap away.</p>
      {!mounted ? (
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-white" />
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl bg-white px-6 py-20 text-center shadow-card">
          <span className="grid size-20 place-items-center rounded-full bg-sale/10 text-sale">
            <Heart className="size-9" />
          </span>
          <p className="mt-5 text-lg font-bold">No favourites yet</p>
          <p className="mt-1 text-sm text-muted">Tap the heart on any product to save it here.</p>
          <Link href="/shop" className="btn-primary mt-6">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
