"use client";

import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn, unsplash } from "@/lib/utils";

export interface Slide {
  title: string;
  text: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  photo: string;
}

/** Full width banner carousel: edge to edge photo, text on the left over a soft dark fade. */
export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5500, stopOnInteraction: false, stopOnMouseEnter: true })]);
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => api && setSelected(api.selectedScrollSnap()), [api]);
  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  return (
    <section className="relative" aria-roledescription="carousel" aria-label="Featured">
      <div ref={ref} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {slides.map((s, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <div
                key={s.title}
                className="hero-slide relative h-[440px] min-w-0 shrink-0 grow-0 basis-full overflow-hidden sm:h-[480px] lg:h-[540px]"
                data-active={i === selected}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${slides.length}`}
              >
                <Image src={unsplash(s.photo, 2000, 900)} alt="" fill priority={i === 0} sizes="100vw" className="hero-photo object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/5" />
                <div className="relative container-x flex h-full items-center">
                  <div className="hero-copy max-w-xl text-white">
                    <Heading className="text-[34px] leading-[1.15] font-bold sm:text-[46px] lg:text-[56px]">{s.title}</Heading>
                    <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85 sm:text-lg">{s.text}</p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <Link href={s.primary.href} className="btn-primary h-12 px-7 text-[15px]">
                        {s.primary.label}
                      </Link>
                      {s.secondary && (
                        <Link href={s.secondary.href} className="btn h-12 border border-white/70 px-7 text-[15px] text-white hover:bg-white hover:text-ink">
                          {s.secondary.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => api?.scrollPrev()}
        aria-label="Previous slide"
        className="absolute top-1/2 left-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white hover:text-ink lg:grid"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button
        onClick={() => api?.scrollNext()}
        aria-label="Next slide"
        className="absolute top-1/2 right-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white hover:text-ink lg:grid"
      >
        <ChevronRight className="size-5" />
      </button>

      <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
        {slides.map((s, i) => (
          <button
            key={s.title}
            onClick={() => api?.scrollTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === selected}
            className={cn("h-2 rounded-full transition-all", i === selected ? "w-8 bg-white" : "w-2 bg-white/50 hover:bg-white/80")}
          />
        ))}
      </div>
    </section>
  );
}
