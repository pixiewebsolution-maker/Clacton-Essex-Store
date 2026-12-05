import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { christmasThemeOn } from "@/lib/season";
import { SEASON_CAPTION } from "@/lib/site";
import { ChristmasTree } from "@/components/season/ChristmasDecor";
import { Reveal } from "@/components/ui/Reveal";

const TILES = [
  {
    title: "Christmas treats",
    text: "Sweet things for the festive table",
    href: "/christmas",
    image: "/products/ajmi-rich-plum-cake.webp",
    tone: "bg-[#8e1b26]",
  },
  {
    title: "For your kitchen",
    text: "Quality cookware and appliances",
    href: "/category/kitchenware",
    image: "/products/preethi-popular.webp",
    tone: "bg-brand-700",
  },
  {
    title: "Footwear to gift",
    text: "Comfortable styles for every step",
    href: "/category/footwear",
    image: "/categories/cutout-nexo-4007-black.webp",
    tone: "bg-[#5b3a1e]",
  },
  {
    title: "Festive savings",
    text: "Seasonal prices across the shop",
    href: "/deals",
    image: null,
    tone: "bg-brand-900",
  },
];

/** "Christmas starts here": a row of festive tiles at the top of the home page while the Christmas theme is on. */
export async function ChristmasShop() {
  if (!(await christmasThemeOn())) return null;
  return (
    <section className="container-x pt-14 sm:pt-20" aria-labelledby="christmas-shop-heading">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <h2 id="christmas-shop-heading" className="section-title text-[32px] leading-[1.1] text-balance sm:text-[46px]">
            Christmas starts here
          </h2>
          <p className="mt-4 max-w-3xl text-xl leading-snug font-semibold text-balance text-[#8e1b26] sm:text-[26px]">{SEASON_CAPTION}</p>
        </div>
      </div>
      <Reveal stagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {TILES.map((t) => (
          <Link
            key={t.title}
            href={t.href}
            className={`group lift relative flex aspect-[4/5] flex-col overflow-hidden rounded-2xl p-5 text-white sm:aspect-[5/6] sm:p-7 ${t.tone}`}
          >
            <span aria-hidden className="xmas-tile-snow absolute inset-0" />
            <span className="relative text-xl leading-tight font-bold sm:text-2xl">{t.title}</span>
            <span className="relative mt-2 line-clamp-2 max-w-[15rem] text-sm text-white/80 sm:text-base">{t.text}</span>
            <span className="relative mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">
              Shop now <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </span>
            {t.image ? (
              <Image
                src={t.image}
                alt=""
                width={360}
                height={360}
                sizes="(min-width:1024px) 220px, 40vw"
                className="pointer-events-none absolute right-[-4%] bottom-[-3%] h-[44%] w-auto object-contain drop-shadow-[0_18px_22px_rgb(0_0_0/0.35)] transition duration-500 group-hover:scale-105"
              />
            ) : (
              <ChristmasTree className="absolute right-[6%] bottom-[5%] h-[42%] w-auto drop-shadow-[0_0_18px_rgb(240_194_79/0.35)]" />
            )}
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
