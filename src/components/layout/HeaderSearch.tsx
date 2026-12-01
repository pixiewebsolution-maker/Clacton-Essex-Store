"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SearchBar } from "./SearchBar";

/** Search button that opens a full-width search box below the header. */
export function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  const Icon = open ? X : Search;
  return (
    <>
      <button
        ref={button}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="header-search"
        aria-label={open ? "Close search" : "Search products"}
        className="grid size-10 place-items-center rounded-lg text-ink transition hover:bg-surface hover:text-brand-500"
      >
        <Icon className="size-[22px]" />
      </button>
      <div ref={panel} id="header-search" hidden={!open} className="absolute inset-x-0 top-full border-t border-line bg-white shadow-pop">
        {open && (
          <div className="container-x animate-fade py-6 [animation-duration:0.25s] sm:py-8">
            <SearchBar autoFocus onNavigate={() => setOpen(false)} className="mx-auto max-w-3xl" />
          </div>
        )}
      </div>
    </>
  );
}
