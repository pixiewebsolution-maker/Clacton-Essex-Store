import Link from "next/link";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductImage } from "./ProductImage";
import { Price } from "./Price";
import { ProductBadges } from "./Badges";
import { AddToCart } from "./AddToCart";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, priority, className }: { product: Product; priority?: boolean; className?: string }) {
  const lowStock = product.inStock && product.stock !== null && product.stock > 0 && product.stock <= 5;
  return (
    <article className={cn("lift group relative flex h-full flex-col rounded-xl border border-line bg-white p-3 hover:border-brand-200", className)}>
      <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden className="block">
        <ProductImage
          src={product.image}
          alt={product.name}
          category={product.categories[0]}
          size={product.size}
          priority={priority}
          className={cn("aspect-square w-full rounded-lg", !product.inStock && "opacity-50 grayscale")}
        />
      </Link>
      <ProductBadges product={product} className="absolute top-5 left-5" />
      <WishlistButton product={product} className="absolute top-4 right-4 z-10" />

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="line-clamp-2 min-h-[2.5em] text-[14.5px] leading-[1.25] font-bold text-ink">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-brand-600">
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} regularPrice={product.regularPrice} className="mt-2" />
        {product.offerText && <p className="mt-0.5 line-clamp-1 text-xs font-bold text-sale">{product.offerText}</p>}
        {lowStock && !product.offerText && <p className="mt-0.5 text-xs font-bold text-sale">Only {product.stock} left</p>}
        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-2 pt-3">
          {product.size && <span className="shrink-0 text-xs font-semibold text-muted">{product.size}</span>}
          <div className="relative z-10 ml-auto min-w-[112px] flex-1 sm:max-w-[140px]">
            <AddToCart product={product} />
          </div>
        </div>
      </div>
    </article>
  );
}
