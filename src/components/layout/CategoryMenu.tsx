"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/types";
import { categoryPhoto } from "@/lib/category-meta";
import { cn } from "@/lib/utils";
import { navLinkClass } from "./NavLink";

/** Shop menu in the main links, with every category. */
export function CategoryMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const active = usePathname() === "/shop";
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        clearTimeout(timer.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        timer.current = setTimeout(() => setOpen(false), 150);
      }}
    >
      <button onClick={() => setOpen(true)} aria-expanded={open} className={cn(navLinkClass(active), "flex items-center gap-1")}>
        Shop
        <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
      </button>

      {open && (
        <div
          className="absolute top-[calc(100%+8px)] left-0 z-50 w-[620px] animate-fade rounded-2xl border border-line bg-white p-4 shadow-pop [animation-duration:0.2s]"
        >
          <ul className="grid grid-cols-2 gap-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-brand-50">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-surface">
                    <Image src={c.image ?? categoryPhoto(c.slug, 120, 120)} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink">{c.name}</span>
                    <span className="text-xs text-muted">{c.count} {c.count === 1 ? "product" : "products"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/shop" onClick={() => setOpen(false)} className="btn-soft mt-3 w-full">
            See all products
          </Link>
        </div>
      )}
    </div>
  );
}
