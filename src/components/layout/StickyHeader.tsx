"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Sticky header that picks up a soft shadow once the page scrolls. */
export function StickyHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-white transition-shadow duration-300",
        scrolled ? "border-transparent shadow-[0_6px_20px_-12px_rgb(31_42_34/0.25)]" : "border-line",
      )}
    >
      {children}
      <div aria-hidden className="scroll-progress" />
    </header>
  );
}
