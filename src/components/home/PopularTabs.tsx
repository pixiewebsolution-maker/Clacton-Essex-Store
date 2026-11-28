"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/ui/Reveal";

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
      <h2 className="text-2xl font-bold sm:text-[28px]">{title}</h2>
      <div role="tablist" aria-label="Filter products" className="no-scrollbar -mx-4 mt-5 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((t) => (
          <button key={t.slug} role="tab" aria-selected={t.slug === active} onClick={() => setActive(t.slug)} className={cn("chip shrink-0", t.slug === active && "chip-active")}>
            {t.label}
          </button>
        ))}
      </div>
      <Reveal stagger key={tab.slug} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {tab.products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </Reveal>
    </div>
  );
}
