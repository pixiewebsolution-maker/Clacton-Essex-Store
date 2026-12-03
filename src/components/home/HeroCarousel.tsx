"use client";

import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { HomeBanner } from "@/lib/banners";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { BannerImage } from "@/components/ui/BannerImage";

/** Full-width banner carousel. Each slide is one finished picture that links to a page. */
export function HeroCarousel({ banners }: { banners: HomeBanner[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 6000, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })]);
  const [selected, setSelected] = useState(0);
  const mounted = useMounted();

  /** Load the slides on either side early, so the next one is never blank. */
  const isNext = (i: number) => [1, banners.length - 1].includes((i - selected + banners.length) % banners.length);

  /** Once someone chooses a slide, leave it there. */
  const go = (move: () => void) => {
    api?.plugins().autoplay?.destroy();
    move();
  };

  const onSelect = useCallback(() => api && setSelected(api.selectedScrollSnap()), [api]);
  useEffect(() => {
    if (!api) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) api.plugins().autoplay?.stop();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  if (!banners.length) return null;

  return (
    <section className="relative" aria-roledescription="carousel" aria-label="Featured">
      <div ref={ref} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {banners.map((b, i) => (
            <div
              key={b.name}
              className="min-w-0 shrink-0 grow-0 basis-full overflow-hidden"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${banners.length}`}
              inert={i !== selected}
            >
              <Link href={b.href} draggable={false} className="block focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-brand-500">
                <BannerImage banner={b} kind="home" alt={b.alt} first={i === 0} soon={mounted && isNext(i)} className={cn(i === selected && "hero-zoom")} />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          {[
            { label: "Previous slide", icon: ChevronLeft, cls: "left-4", move: () => api?.scrollPrev() },
            { label: "Next slide", icon: ChevronRight, cls: "right-4", move: () => api?.scrollNext() },
          ].map((b) => (
            <button
              key={b.label}
              onClick={() => go(b.move)}
              aria-label={b.label}
              className={cn(
                "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink transition hover:bg-brand-500 hover:text-white lg:grid",
                b.cls,
              )}
            >
              <b.icon className="size-5" />
            </button>
          ))}

          <div className="absolute inset-x-0 bottom-0 flex justify-center sm:bottom-1">
            {banners.map((b, i) => (
              <button key={b.name} onClick={() => go(() => api?.scrollTo(i))} aria-label={`Go to slide ${i + 1}`} aria-current={i === selected} className="group px-1.5 py-2">
                <span
                  className={cn(
                    "block h-2 rounded-full ring-1 ring-white transition-all",
                    i === selected ? "w-8 bg-brand-500" : "w-2 bg-brand-300 group-hover:bg-brand-400",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
