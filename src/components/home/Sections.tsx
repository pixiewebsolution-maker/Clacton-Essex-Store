import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgePoundSterling, ShieldCheck, Store, Truck } from "lucide-react";
import type { Brand, Category, Product } from "@/lib/types";
import { categoryMeta, categoryPhoto, MAIN_CATEGORIES, mainFirst } from "@/lib/category-meta";
import { delivery, site } from "@/lib/site";
import { cn, unsplash } from "@/lib/utils";
import { maxWholesaleDiscount, WHOLESALE_TIERS } from "@/lib/wholesale";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Rail } from "@/components/ui/Rail";
import { BrandTile } from "@/components/brand/BrandTile";
import { ProductCard } from "@/components/product/ProductCard";

/* Quick links under the header ---------------------------------------------- */
const STRIP = [
  { slug: "rice", label: "Rice" },
  { slug: "breakfast", label: "Breakfast" },
  { slug: "spices-masalas", label: "Spices" },
  { slug: "snacks-sweets", label: "Snacks" },
  { slug: "pickles", label: "Pickles" },
  { slug: "fish-seafood", label: "Fish" },
  { slug: "kitchenware", label: "Kitchen" },
  { slug: "footwear", label: "Footwear" },
];

export function CategoryStrip({ categories }: { categories: Category[] }) {
  const items = mainFirst(STRIP.filter((s) => categories.some((c) => c.slug === s.slug)));
  if (!items.length) return null;
  return (
    <nav aria-label="Popular categories" className="bg-brand-800">
      <ul className="no-scrollbar container-x flex gap-2.5 overflow-x-auto py-3 lg:justify-between">
        {items.map((s) => {
          const Icon = categoryMeta(s.slug).icon;
          return (
            <li key={s.slug} className="shrink-0 lg:flex-1">
              <Link
                href={`/category/${s.slug}`}
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-lg border border-sun-400/60 px-4 text-sm font-bold transition hover:bg-sun-400 hover:text-ink",
                  MAIN_CATEGORIES.includes(s.slug) ? "border-sun-400 bg-sun-400 text-ink hover:bg-sun-300" : "text-white",
                )}
              >
                <Icon className="size-[18px]" />
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Shop by category ---------------------------------------------------------- */
export function CategorySection({ categories }: { categories: Category[] }) {
  return (
    <section className="container-x pt-14">
      <SectionHeading title="Shop by category" href="/shop" linkLabel="See all products" />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 min-[480px]:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-6">
        {mainFirst(categories).map((c) => (
          <li key={c.slug}>
            <Link href={`/category/${c.slug}`} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-surface ring-sun-400 transition group-hover:ring-4">
                <Image
                  src={c.image ?? categoryPhoto(c.slug, 560, 560)}
                  alt=""
                  fill
                  sizes="(min-width:1024px) 200px, (min-width:480px) 30vw, 46vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              </span>
              <span className="mt-3 block text-center text-[16.5px] leading-tight font-bold group-hover:text-brand-600 sm:text-base">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Brands --------------------------------------------------------------------- */
const HOME_BRANDS = [
  "periyar",
  "pavizham",
  "brahmins",
  "ajmi",
  "palat",
  "heera",
  "aashirvaad",
  "tilda",
  "preethi",
  "sreeram",
  "nexo",
  "kasilas",
];

export function BrandSection({ brands }: { brands: Brand[] }) {
  // Fall back to whichever brands the shop has, so this still works with WooCommerce-only brands.
  const stocked = brands.filter((b) => b.count > 0);
  const named = HOME_BRANDS.flatMap((slug) => stocked.find((b) => b.slug === slug) ?? []);
  const list = named.length ? named : stocked.slice(0, 12);
  if (!list.length) return null;
  return (
    <section className="bg-brand-50 py-12 sm:py-14">
      <div className="container-x">
        <SectionHeading title="Shop by brand" href="/brands" linkLabel="See all brands" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
          {list.map((b) => (
            <BrandTile key={b.slug} brand={b} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* Product rail section ------------------------------------------------------ */
export function ProductRailSection({ title, href, linkLabel, products }: { title: string; href: string; linkLabel?: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x pt-14">
      <SectionHeading title={title} href={href} linkLabel={linkLabel} />
      <Rail>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </Rail>
    </section>
  );
}

/* Wholesale promotion -------------------------------------------------------- */
export function WholesaleSection({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="relative isolate mt-16 overflow-hidden bg-brand-900 py-14 text-white">
      <Image src={unsplash("photo-1758745464235-ccb8c1253074", 2000, 1100)} alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/95 via-brand-900/90 to-brand-900/70" />
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <h2 className="text-[30px] leading-tight font-bold sm:text-[40px]">Buy in bulk and save up to {maxWholesaleDiscount}%</h2>
            <p className="mt-3 max-w-xl text-[16.5px] leading-relaxed text-white/85 sm:text-lg">
              Get wholesale savings on selected rice, spices, pulses and cooking essentials. Add more of the same product and the price drops in
              your basket.
            </p>
            <Link href="/wholesale" className="btn mt-6 h-12 bg-sun-400 px-7 text-[16.5px] text-ink hover:bg-sun-300">
              Shop wholesale
            </Link>
          </div>
          <ul className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {WHOLESALE_TIERS.map((t) => (
              <li key={t.min} className="rounded-xl border border-sun-400/70 bg-brand-950/50 px-2 py-5 text-center sm:py-7">
                <span className="block text-[14.5px] font-semibold text-white/85 sm:text-sm">{t.min} or more</span>
                <span className="mt-1.5 block text-xl font-bold text-sun-400 sm:text-3xl">Save {t.off}%</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 text-ink">
          <Rail>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Rail>
        </div>
      </div>
    </section>
  );
}

/* Fish ------------------------------------------------------------------------ */
export function FishSection({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x pt-14">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.9fr]">
        <Link href="/category/fish-seafood" className="group relative isolate flex min-h-[320px] overflow-hidden rounded-2xl bg-ink lg:min-h-full">
          <Image
            src={unsplash("photo-1615141982883-c7ad0e69fd62", 900, 1100)}
            alt=""
            fill
            sizes="(min-width:1024px) 420px, 100vw"
            className="-z-20 object-cover transition duration-[1.2s] ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/65 via-45% to-transparent" />
          <div className="mt-auto p-7 text-white sm:p-9">
            <h2 className="text-[30px] leading-tight font-bold sm:text-[36px]">Fish and seafood</h2>
            <p className="mt-2 text-[16.5px] leading-relaxed text-white/85">
              Chilled sardines and tuna, with frozen mackerel and jumbo prawns, ready for your next curry or fry.
            </p>
            <span className="btn mt-5 h-11 bg-sun-400 px-5 text-ink group-hover:bg-sun-300">
              Shop fish <ArrowRight className="size-4" />
            </span>
          </div>
        </Link>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* Service tiles --------------------------------------------------------------- */
export function TrustTiles() {
  const items = [
    { icon: Truck, title: "Local delivery", text: `Free on orders over £${delivery.freeThreshold} to ${delivery.areas.join(", ")} postcodes.`, tone: "bg-brand-50" },
    { icon: Store, title: "Click and collect", text: "Order online and collect free from 74 St. Osyth Road.", tone: "bg-sun-100" },
    { icon: BadgePoundSterling, title: "Wholesale savings", text: `Save up to ${maxWholesaleDiscount}% when you buy selected products in bulk.`, tone: "bg-[#fbe9e4]" },
    { icon: ShieldCheck, title: "Help when you need it", text: "Call or message the shop about a product or your order.", tone: "bg-[#e8eff8]" },
  ];
  return (
    <section className="container-x pt-14">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((f) => (
          <li key={f.title} className={`rounded-2xl p-6 ${f.tone}`}>
            <f.icon className="size-8 text-brand-700" strokeWidth={1.75} />
            <p className="mt-4 text-lg font-bold">{f.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-ink/75">{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Help banner ---------------------------------------------------------------- */
export function HelpBanner() {
  const text = encodeURIComponent("Hello, I am looking for a product.");
  return (
    <section className="container-x pt-14">
      <div className="relative grid overflow-hidden rounded-2xl bg-brand-50 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative z-10 p-7 sm:p-10 lg:p-12">
          <h2 className="max-w-lg text-[31px] leading-tight font-bold sm:text-4xl">Can&apos;t find what you&apos;re looking for?</h2>
          <p className="mt-3 max-w-md text-[16.5px] text-ink/75">
            Send us the product name or a photo of the pack on WhatsApp and we&apos;ll let you know whether we can supply it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`https://wa.me/${site.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Message us on WhatsApp
            </a>
            <a href={site.phoneHref} className="btn-outline">
              Call {site.phone}
            </a>
          </div>
        </div>
        <div className="relative min-h-[220px]">
          <Image src={unsplash("photo-1682490301133-db17d61a5324", 900, 620)} alt="" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
