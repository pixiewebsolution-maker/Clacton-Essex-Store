import Image from "next/image";
import { categoryMeta } from "@/lib/category-meta";
import { cn } from "@/lib/utils";

interface Props {
  src: string | null;
  alt: string;
  category?: string;
  size?: string | null;
  sizes?: string;
  priority?: boolean;
  className?: string;
  large?: boolean;
}

/**
 * Product photo. Until photos are uploaded in WooCommerce, shows a clean category icon tile
 * so the grid stays tidy.
 */
export function ProductImage({ src, alt, category, size, sizes = "(min-width:1024px) 240px, 45vw", priority, className, large }: Props) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-white", className)}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("transition-transform duration-300 group-hover:scale-105", src.includes("images.unsplash.com") ? "object-cover" : "object-contain p-2")} />
      </div>
    );
  }
  const meta = categoryMeta(category);
  const Icon = meta.icon;
  return (
    <div className={cn("relative flex flex-col items-center justify-center bg-surface", className)} role="img" aria-label={alt}>
      <span
        className={cn("grid place-items-center rounded-full transition-transform duration-300 group-hover:scale-105", large ? "size-40" : "size-20")}
        style={{ backgroundColor: meta.tint, color: meta.ink }}
      >
        <Icon strokeWidth={1.5} className={large ? "size-20" : "size-10"} />
      </span>
      {size && <span className={cn("mt-3 font-bold text-muted", large ? "text-base" : "text-xs")}>{size}</span>}
    </div>
  );
}
