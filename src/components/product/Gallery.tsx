"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { fillsTile, ProductImage } from "./ProductImage";

export function Gallery({ images, name, category, size }: { images: string[]; name: string; category?: string; size?: string | null }) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return <ProductImage src={null} alt={name} category={category} size={size} large className="aspect-square w-full rounded-2xl" />;
  }
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        <Image src={images[active]} alt={name} fill priority sizes="(min-width:1024px) 600px, 100vw" className={fillsTile(images[active]) ? "object-cover" : "object-contain p-8"} />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.slice(0, 5).map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              className={cn("relative size-20 overflow-hidden rounded-2xl border-2 bg-white transition", i === active ? "border-brand-700" : "border-line hover:border-brand-300")}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
