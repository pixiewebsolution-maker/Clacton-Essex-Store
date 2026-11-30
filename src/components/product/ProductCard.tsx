import Link from "next/link";
import type { Product } from "@/lib/types";
import { brandName } from "@/lib/brand-names";
import { isWholesale, unitPrice, WHOLESALE_TIERS } from "@/lib/wholesale";
import { cn, formatPrice } from "@/lib/utils";
import { ProductImage } from "./ProductImage";
import { Price } from "./Price";
import { ProductBadges } from "./Badges";
import { AddToCart } from "./AddToCart";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, priority, className }: { product: Product; priority?: boolean; className?: string }) {
  const lowStock = product.inStock && product.stock !== null && product.stock > 0 && product.stock <= 5;
  const bulk = isWholesale(product) ? WHOLESALE_TIERS.find((t) => product.stock === null || product.stock >= t.min) : undefined;
  const note = product.offerText ?? (lowStock ? `Only ${product.stock} left` : null);

  return (
    <article className={cn("lift group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white hover:border-brand-300", className)}>
      <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden className="block">
        <ProductImage
          src={product.image}
          alt=""
          category={product.categories[0]}
          size={product.size}
          priority={priority}
          className={cn("aspect-square w-full", !product.inStock && "opacity-50 grayscale")}
        />
      </Link>
      <ProductBadges product={product} className="absolute top-0 left-0 rounded-none rounded-br-xl px-3 py-2" />
      <WishlistButton product={product} className="absolute top-2.5 right-2.5 z-10 shadow-card" />

      <div className="flex flex-1 flex-col border-t border-line p-3.5 sm:p-4">
        {product.brand && <p className="text-xs font-semibold text-muted">{brandName(product.brand)}</p>}
        <h3 className="mt-0.5 line-clamp-3 text-[16.5px] leading-[1.3] font-bold text-ink">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-brand-600">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto pt-3">
          <Price price={product.price} regularPrice={product.regularPrice} />
          <p className="mt-0.5 min-h-[1.25rem] text-xs font-semibold">
            {bulk ? (
              <span className="text-brand-600">
                {formatPrice(unitPrice(product, bulk.min))} each when you buy {bulk.min}
              </span>
            ) : (
              note && <span className="text-sale">{note}</span>
            )}
          </p>
          <div className="relative z-10 mt-2.5">
            <AddToCart product={product} />
          </div>
        </div>
      </div>
    </article>
  );
}
