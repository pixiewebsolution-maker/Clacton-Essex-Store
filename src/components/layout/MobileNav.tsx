"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, Menu, Phone, ShoppingBag, Tag, X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { create } from "zustand";
import type { Category } from "@/lib/types";
import { categoryPhoto } from "@/lib/category-meta";
import { nav, site } from "@/lib/site";
import { cartCount, useCart } from "@/store/cart";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";

const useMobileUi = create<{ open: boolean; set: (v: boolean) => void }>((set) => ({ open: false, set: (open) => set({ open }) }));

export function MobileMenuButton({ categories }: { categories: Category[] }) {
  const { open, set } = useMobileUi();
  const pathname = usePathname();

  useEffect(() => set(false), [pathname, set]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <button onClick={() => set(true)} aria-label="Open menu" className="-ml-1 grid size-10 place-items-center rounded-lg text-ink hover:bg-surface lg:hidden">
        <Menu className="size-6" />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="absolute inset-0 bg-ink/50" onClick={() => set(false)} />
            <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-fade flex-col bg-white [animation-duration:0.25s]">
              <div className="flex items-center justify-between border-b border-line p-4">
                <Logo />
                <button onClick={() => set(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-lg bg-surface">
                  <X className="size-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <ul className="divide-y divide-line border-b border-line">
                  {nav.map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} className="block py-3 text-[16.5px] font-bold">
                        {n.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 mb-3 text-sm font-bold text-muted">Shop by category</p>
                <ul className="grid grid-cols-3 gap-2">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/category/${c.slug}`} className="flex flex-col items-center gap-1.5 text-center">
                        <span className="relative size-16 overflow-hidden rounded-full bg-surface">
                          <Image src={c.image ?? categoryPhoto(c.slug, 140, 140)} alt="" fill sizes="64px" className="object-cover" />
                        </span>
                        <span className="text-[13px] leading-tight font-bold text-ink">{c.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <a href={site.phoneHref} className="btn-primary m-4">
                <Phone className="size-4" /> Call {site.phone}
              </a>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** Bottom tab bar on phones. */
export function MobileTabBar() {
  const pathname = usePathname();
  const mounted = useMounted();
  const count = useCart((s) => cartCount(s.lines));
  const openCart = useCart((s) => s.open);
  const openMenu = useMobileUi((s) => s.set);

  const item = "flex flex-1 flex-col items-center gap-1 py-2 text-[12.5px] font-bold transition";
  const on = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex">
        <Link href="/" className={cn(item, on("/") ? "text-brand-600" : "text-muted")}>
          <Home className="size-[22px]" /> Home
        </Link>
        <button onClick={() => openMenu(true)} className={cn(item, on("/category") || on("/shop") ? "text-brand-600" : "text-muted")}>
          <LayoutGrid className="size-[22px]" /> Categories
        </button>
        <Link href="/deals" className={cn(item, on("/deals") ? "text-brand-600" : "text-muted")}>
          <Tag className="size-[22px]" /> Offers
        </Link>
        <Link href="/wishlist" className={cn(item, on("/wishlist") ? "text-brand-600" : "text-muted")}>
          <Heart className="size-[22px]" /> Saved
        </Link>
        <button onClick={openCart} className={cn(item, "text-muted")}>
          <span className="relative">
            <ShoppingBag className="size-[22px]" />
            {mounted && count > 0 && (
              <span className="absolute -top-1.5 -right-2.5 grid min-w-[18px] place-items-center rounded-full bg-brand-500 px-1 text-[12px] font-bold text-white">
                {count}
              </span>
            )}
          </span>
          Basket
        </button>
      </div>
    </nav>
  );
}
