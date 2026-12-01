"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Horizontal product / category carousel (Embla). Drag or swipe, arrows on desktop. */
export function Rail({ children, className, itemClassName }: { children: ReactNode[]; className?: string; itemClassName?: string }) {
  const [ref, api] = useEmblaCarousel({ align: "start", dragFree: true, containScroll: "trimSnaps" });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    if (!api) return;
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const frame = requestAnimationFrame(update);
    api.on("select", update).on("reInit", update).on("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      api.off("select", update).off("reInit", update).off("scroll", update);
    };
  }, [api, update]);

  return (
    <div className={cn("relative min-w-0", className)}>
      <div ref={ref} className="-mx-4 -mt-4 -mb-12 overflow-hidden px-4 pt-4 pb-12">
        <div className="-ml-4 flex touch-pan-y">
          {children.map((child, i) => (
            <div key={i} className={cn("min-w-0 shrink-0 grow-0 basis-[48%] pl-4 sm:basis-[33.333%] md:basis-1/4 lg:basis-1/5", itemClassName)}>
              {child}
            </div>
          ))}
        </div>
      </div>
      {[
        { dir: "prev", show: canPrev, icon: ChevronLeft, cls: "-left-4", onClick: () => api?.scrollPrev() },
        { dir: "next", show: canNext, icon: ChevronRight, cls: "-right-4", onClick: () => api?.scrollNext() },
      ].map((b) => (
        <button
          key={b.dir}
          onClick={b.onClick}
          aria-label={b.dir === "prev" ? "Previous" : "Next"}
          className={cn(
            "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink shadow-card transition hover:bg-brand-500 hover:text-white lg:grid",
            b.cls,
            !b.show && "pointer-events-none opacity-0",
          )}
        >
          <b.icon className="size-5" />
        </button>
      ))}
    </div>
  );
}
