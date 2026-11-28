"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/types";
import { categoryPhoto } from "@/lib/category-meta";
import { cn } from "@/lib/utils";

/** Category dropdown. "select" sits next to the search bar, "link" sits in the main navigation. */
export function CategoryMenu({ categories, variant = "select" }: { categories: Category[]; variant?: "select" | "link" }) {
  const [open, setOpen] = useState(false);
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
      {variant === "select" ? (
        <button
          onClick={() => setOpen(true)}
          aria-expanded={open}
          className="flex h-11 w-52 shrink-0 items-center justify-between gap-2 rounded-lg border border-line bg-white px-4 text-sm font-bold text-ink"
        >
          <span className="flex items-center gap-2">
            <LayoutGrid className="size-4 text-brand-500" />
            All Categories
          </span>
          <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
        </button>
      ) : (
        <button
          onClick={() => setOpen(true)}
          aria-expanded={open}
          className="flex items-center gap-1 px-3 py-2 text-[15px] font-semibold text-ink transition hover:text-brand-600"
        >
          Categories
          <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
        </button>
      )}

      {open && (
        <div
          className={cn(
            "absolute top-[calc(100%+8px)] z-50 w-[620px] animate-fade rounded-xl border border-line bg-white p-3 shadow-pop [animation-duration:0.2s]",
            variant === "select" ? "left-0" : "left-1/2 -translate-x-1/2",
          )}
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
                    <span className="text-xs text-muted">{c.count} items</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
