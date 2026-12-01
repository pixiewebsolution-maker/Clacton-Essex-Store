"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/product/ProductCard";

export interface Tab {
  slug: string;
  label: string;
  href: string;
  products: Product[];
}

/** Filter tabs over a product grid. All tabs are rendered on the server, switching is instant. */
export function PopularTabs({ title, tabs }: { title: string; tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.slug);
  const tab = tabs.find((t) => t.slug === active) ?? tabs[0];
  if (!tab) return null;
  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-[32px] leading-[1.1] sm:text-[46px]">{title}</h2>
        <div role="group" aria-label="Filter products" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button key={t.slug} aria-pressed={t.slug === active} onClick={() => setActive(t.slug)} className={cn("chip shrink-0", t.slug === active && "chip-active")}>
            {t.label}
          </button>
        ))}
        </div>
      </div>
      <div key={tab.slug} className="grid animate-fade grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
        {tab.products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
