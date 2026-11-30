"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

/** Mobile slide-up sheet that wraps the same filter sidebar used on desktop. */
export function FilterSheet({ children, activeCount }: { children: ReactNode; activeCount: number }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)} className="chip h-11 px-4 font-semibold lg:hidden">
        <SlidersHorizontal className="size-4" /> Filters
        {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-500 text-[12px] text-white">{activeCount}</span>}
      </button>
      {open && (
        <div className="fixed inset-0 z-[65] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <div
            onClick={(e) => (e.target as HTMLElement).closest("a:not([data-keep-open])") && setOpen(false)}
            className="absolute inset-x-0 bottom-0 max-h-[85dvh] animate-fade overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] [animation-duration:0.25s]"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-lg font-bold">Filters</p>
              <button onClick={() => setOpen(false)} aria-label="Close filters" className="grid size-10 place-items-center rounded-full bg-surface">
                <X className="size-5" />
              </button>
            </div>
            {children}
            <div className="sticky -bottom-5 -mx-5 mt-5 border-t border-line bg-white p-4">
              <button onClick={() => setOpen(false)} className="btn-primary w-full">
                Show results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
