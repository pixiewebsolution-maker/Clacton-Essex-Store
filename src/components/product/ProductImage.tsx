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

/** Lifestyle photos fill the tile. Pack shots and cut-outs are shown whole, with space around them. */
export const fillsTile = (src: string) => src.includes("images.unsplash.com") || src.startsWith("/photos/");

export function ProductImage({ src, alt, category, size, sizes = "(min-width:1024px) 300px, 46vw", priority, className, large }: Props) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden", fillsTile(src) ? "bg-surface" : "bg-white", className)}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("transition-transform duration-500 group-hover:scale-105", fillsTile(src) ? "object-cover" : "object-contain p-[9%]")}
        />
      </div>
    );
  }
  const meta = categoryMeta(category);
  const Icon = meta.icon;
  return (
    <div className={cn("relative flex flex-col items-center justify-center bg-surface", className)} role="img" aria-label={alt}>
      <span className={cn("grid place-items-center rounded-full", large ? "size-40" : "size-20")} style={{ backgroundColor: meta.tint, color: meta.ink }}>
        <Icon strokeWidth={1.5} className={large ? "size-20" : "size-10"} />
      </span>
      {size && <span className={cn("mt-3 font-bold text-muted", large ? "text-base" : "text-xs")}>{size}</span>}
    </div>
  );
}
