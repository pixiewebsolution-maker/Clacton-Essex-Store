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
  /** Unsplash photo id, or a path in /public */
  photo: string;
  /** Pale backdrop, so use dark text */
  light?: boolean;
  /** Transparent product cut-outs lined up on the right, with their width in px on desktop */
  packs?: { src: string; alt: string; width: number; height: number; shown: number }[];
}

/** Full-width banner carousel: edge-to-edge photo, text on the left and real products lined up on the right. */
export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [ref, api] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 6000, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })]);
  const [selected, setSelected] = useState(0);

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

  return (
    <section className="relative" aria-roledescription="carousel" aria-label="Featured">
      <div ref={ref} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {slides.map((s, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <div
                key={s.title}
                className="hero-slide relative isolate h-[600px] min-w-0 shrink-0 grow-0 basis-full overflow-hidden bg-brand-900 sm:h-[520px] lg:h-[560px]"
                data-active={i === selected}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${slides.length}`}
                inert={i !== selected}
              >
                <Image src={s.photo.startsWith("/") ? s.photo : unsplash(s.photo, 2000, 900)} alt="" fill priority={i === 0} sizes="100vw" className="hero-photo -z-10 object-cover" />
                {!s.light && <div
                  className={cn(
                    "absolute inset-0 -z-10 bg-gradient-to-b sm:bg-gradient-to-r",
                    s.packs
                      ? "from-brand-950/95 via-brand-900/80 to-brand-900/25"
                      : "from-brand-950/90 via-brand-950/60 to-transparent sm:via-50% sm:to-85%",
                  )}
                />}
                <div className="container-x flex h-full flex-col pt-10 pb-12 sm:flex-row sm:items-center sm:py-0">
                  <div className={cn("hero-copy shrink-0 sm:w-[50%] lg:w-[46%]", s.light ? "text-ink" : "text-white")}>
                    <Heading className="text-[33px] leading-[1.12] font-bold text-balance sm:text-[42px] lg:text-[56px]">{s.title}</Heading>
                    <p className="mt-4 max-w-md text-[16.5px] leading-relaxed opacity-90 sm:text-lg">{s.text}</p>
                    <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                      <Link href={s.primary.href} className={cn("btn h-12 px-7 text-[16.5px]", s.light ? "bg-brand-800 text-white hover:bg-brand-900" : "bg-sun-400 text-ink hover:bg-sun-300")}>
                        {s.primary.label}
                      </Link>
                      {s.secondary && (
                        <Link href={s.secondary.href} className={cn("btn h-12 border px-6 text-[16.5px]", s.light ? "border-brand-800 text-brand-800 hover:bg-brand-800 hover:text-white" : "border-white/70 text-white hover:bg-white hover:text-ink")}>
                          {s.secondary.label}
                        </Link>
                      )}
                    </div>
                  </div>

                  {s.packs && (
                    <div className="hero-packs relative mt-auto flex min-h-0 flex-1 items-end justify-center gap-2 pt-4 pb-1 sm:mt-0 sm:h-full sm:gap-3 sm:pb-14 lg:gap-5 lg:pb-16">
                      {s.packs.map((p) => (
                        <div key={p.src} className="min-w-0 [filter:drop-shadow(0_16px_14px_rgb(40_20_0/0.38))]" style={{ flex: `0 1 ${p.shown}px` }}>
                          <Image
                            src={p.src}
                            alt={p.alt}
                            width={p.width}
                            height={p.height}
                            priority={i === 0}
                            sizes="(min-width:1024px) 280px, 30vw"
                            className="mx-auto h-auto max-h-[235px] w-full object-contain object-bottom sm:max-h-[400px]"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {[
        { label: "Previous slide", icon: ChevronLeft, cls: "left-4", move: () => api?.scrollPrev() },
        { label: "Next slide", icon: ChevronRight, cls: "right-4", move: () => api?.scrollNext() },
      ].map((b) => (
        <button
          key={b.label}
          onClick={() => go(b.move)}
          aria-label={b.label}
          className={cn(
            "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-card transition hover:bg-sun-400 min-[1400px]:grid",
            b.cls,
          )}
        >
          <b.icon className="size-5" />
        </button>
      ))}

      <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
        {slides.map((s, i) => (
          <button key={s.title} onClick={() => go(() => api?.scrollTo(i))} aria-label={`Go to slide ${i + 1}`} aria-current={i === selected} className="group py-2">
            <span className={cn("block h-2 rounded-full transition-all", slides[selected]?.light
                  ? i === selected ? "w-8 bg-brand-800" : "w-2 bg-brand-800/40 group-hover:bg-brand-800"
                  : i === selected ? "w-8 bg-sun-400" : "w-2 bg-white/60 group-hover:bg-white")} />
          </button>
        ))}
      </div>
    </section>
  );
}
