import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Fish, ShieldCheck, Store, Truck } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { categoryMeta, categoryPhoto } from "@/lib/category-meta";
import { delivery, site } from "@/lib/site";
import { formatPrice, unsplash } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Rail } from "@/components/ui/Rail";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductImage } from "@/components/product/ProductImage";

/* Trust strip under the hero ------------------------------------------------ */
export function TrustStrip() {
  const items = [
    { icon: Fish, title: "Fresh every week", text: "Fish and vegetables restocked" },
    { icon: Truck, title: "Free delivery", text: `On orders over £${delivery.freeThreshold}` },
    { icon: ShieldCheck, title: "Secure payment", text: "100% protected checkout" },
    { icon: Store, title: "Click and collect", text: `Free from our ${site.address.city} store` },
  ];
  return (
    <section className="container-x pt-6">
      <ul className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-white p-5 lg:grid-cols-4">
        {items.map((f) => (
          <li key={f.title} className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
              <f.icon className="size-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold">{f.title}</span>
              <span className="mt-0.5 block text-xs text-muted">{f.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Shop by category ---------------------------------------------------------- */
export function CategorySection({ categories }: { categories: Category[] }) {
  return (
    <section className="container-x pt-14">
      <SectionHeading title="Shop by Category" href="/shop" linkLabel="All Categories" />
      <Rail itemClassName="basis-[44%] sm:basis-[30%] md:basis-[22%] lg:basis-1/6">
        {categories.map((c) => {
          const meta = categoryMeta(c.slug);
          const Icon = meta.icon;
          return (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="lift group relative isolate block aspect-[3/4] overflow-hidden rounded-2xl bg-surface"
            >
              <Image
                src={c.image ?? categoryPhoto(c.slug, 480, 640)}
                alt=""
                fill
                sizes="(min-width:1024px) 210px, (min-width:640px) 30vw, 44vw"
                className="-z-10 object-cover transition duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

              <span
                className="absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-white/95 shadow-card transition duration-300 group-hover:scale-110"
                style={{ color: meta.ink }}
              >
                <Icon className="size-[18px]" />
              </span>

              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                <span className="min-w-0">
                  <span className="line-clamp-2 text-base leading-tight font-bold sm:text-[17px]">{c.name}</span>
                  <span className="mt-1 block text-xs font-semibold text-white/80">
                    {c.count} {c.count === 1 ? "product" : "products"}
                  </span>
                </span>
                <span className="grid size-8 shrink-0 translate-x-1 place-items-center rounded-full bg-white text-ink opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                  <ArrowRight className="size-4" />
                </span>
              </span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" style={{ backgroundColor: meta.ink }} />
            </Link>
          );
        })}
      </Rail>
    </section>
  );
}

/* Product rail section ------------------------------------------------------ */
export function ProductRailSection({ title, href, products }: { title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x pt-14">
      <SectionHeading title={title} href={href} />
      <Rail>
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 2} />
        ))}
      </Rail>
    </section>
  );
}

/* Two promo banners ---------------------------------------------------------- */
export function PromoPair({ vegFrom, fishFrom }: { vegFrom: number | null; fishFrom: number | null }) {
  const cards = [
    {
      title: "Fresh Kerala Vegetables",
      text: "Drumstick, snake gourd, banana flower, tapioca and more, picked for South Indian cooking.",
      from: vegFrom,
      href: "/category/fresh-vegetables",
      cta: "Shop Vegetables",
      photo: "photo-1590779033100-9f60a05a013d",
      tone: "from-brand-950/90 via-brand-900/65 to-brand-900/5",
    },
    {
      title: "Fish and Seafood",
      text: "Mackerel, sardines, pearlspot and jumbo prawns, chilled or fresh frozen every week.",
      from: fishFrom,
      href: "/category/fish-seafood",
      cta: "Shop Seafood",
      photo: "photo-1611214774777-3d997a9d0e35",
      tone: "from-[#06283a]/90 via-[#0b3b52]/65 to-[#0b3b52]/5",
    },
  ];
  return (
    <section className="container-x grid gap-5 pt-14 md:grid-cols-2">
      {cards.map((c) => (
        <Link key={c.title} href={c.href} className="group relative isolate flex min-h-[300px] overflow-hidden rounded-2xl sm:min-h-[340px]">
          <Image
            src={unsplash(c.photo, 1100, 700)}
            alt=""
            fill
            sizes="(min-width:768px) 640px, 100vw"
            className="-z-10 object-cover transition duration-[1.2s] ease-out group-hover:scale-110"
          />
          <div className={`absolute inset-0 -z-10 bg-gradient-to-r ${c.tone}`} />

          {c.from !== null && (
            <div className="absolute top-5 right-5 grid size-[88px] rotate-6 place-items-center rounded-full bg-sun-400 text-center text-ink shadow-pop transition duration-500 group-hover:rotate-0 sm:size-24">
              <span className="leading-none">
                <span className="block text-[11px] font-bold">FROM</span>
                <span className="mt-0.5 block text-xl font-bold sm:text-[22px]">{formatPrice(c.from)}</span>
              </span>
            </div>
          )}

          <div className="flex max-w-[78%] flex-col justify-end p-6 text-white sm:max-w-[68%] sm:p-9">
            <h3 className="text-[28px] leading-tight font-bold sm:text-[34px]">{c.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-[15px]">{c.text}</p>
            <span className="btn mt-6 h-11 w-fit bg-white px-6 text-ink transition group-hover:bg-brand-500 group-hover:text-white">
              {c.cta}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}

/* Wallet saver banner + click and collect card ------------------------------ */
export function OfferBanners({ maxDiscount }: { maxDiscount: number }) {
  return (
    <section className="container-x grid gap-5 pt-14 lg:grid-cols-[1.9fr_1fr]">
      <div className="group relative flex min-h-[260px] overflow-hidden rounded-2xl bg-brand-800 text-white">
        <Image src={unsplash("photo-1716816211590-c15a328a5ff0", 900, 520)} alt="" fill sizes="(min-width:1024px) 800px, 100vw" className="object-cover opacity-30 transition duration-[1.5s] group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-900/85 to-transparent" />
        <div className="relative z-10 flex max-w-md flex-col justify-center p-7 sm:p-10">
          <p className="text-sm font-bold text-sun-300">Limited time offer</p>
          <h3 className="mt-2 text-3xl leading-tight font-bold sm:text-4xl">Wallet Saver Deals</h3>
          <p className="mt-3 text-sm text-white/80">
            {maxDiscount > 0 ? `Save up to ${maxDiscount}% on selected staples while stocks last.` : "Weekly price drops on everyday staples while stocks last."}
          </p>
          <Link href="/deals" className="btn mt-6 h-10 w-fit bg-white px-5 text-brand-700 hover:bg-brand-50">
            Shop Now
          </Link>
        </div>
        {maxDiscount > 0 && (
          <div className="absolute top-6 right-6 z-10 grid size-24 place-items-center rounded-full bg-sun-400 text-center text-ink sm:top-1/2 sm:right-10 sm:size-28 sm:-translate-y-1/2">
            <span className="leading-none">
              <span className="block text-xs font-bold">UP TO</span>
              <span className="block text-3xl font-bold">{maxDiscount}%</span>
              <span className="block text-xs font-bold">OFF</span>
            </span>
          </div>
        )}
      </div>
      <div className="relative flex overflow-hidden rounded-2xl bg-brand-50 p-7 sm:p-8">
        <div className="relative z-10 flex max-w-[65%] flex-col justify-center">
          <h3 className="text-2xl leading-tight font-bold">Order Online, Collect in Store</h3>
          <p className="mt-2 text-sm text-ink/70">Pick a time at checkout and collect your shopping free from our {site.address.city} store.</p>
          <Link href="/contact#delivery" className="btn-primary mt-5 h-10 w-fit px-5">
            Learn More
          </Link>
        </div>
        <Store aria-hidden strokeWidth={1.2} className="absolute -right-4 -bottom-4 size-44 text-brand-200" />
      </div>
    </section>
  );
}

/* Daily best sells: side banner + product rail ------------------------------ */
export function DailyBestSells({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x pt-14">
      <SectionHeading title="Daily Best Sells" href="/shop" />
      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="relative hidden min-h-[380px] overflow-hidden rounded-2xl lg:block">
          <Image src={unsplash("photo-1584473457406-6240486418e9", 520, 760)} alt="" fill sizes="260px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/40 to-transparent" />
          <div className="relative p-6">
            <h3 className="text-[26px] leading-tight font-bold">Bring the taste of Kerala home</h3>
            <Link href="/shop" className="btn-primary mt-5 h-10 px-5">
              Shop Now <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <Rail itemClassName="basis-[48%] sm:basis-[33.333%] lg:basis-1/4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </Rail>
      </div>
    </section>
  );
}

/* Four compact product lists ------------------------------------------------ */
export function ProductColumns({ columns }: { columns: { title: string; href: string; products: Product[] }[] }) {
  return (
    <section className="container-x grid gap-8 pt-14 sm:grid-cols-2 lg:grid-cols-4">
      {columns
        .filter((c) => c.products.length)
        .map((col) => (
          <div key={col.title}>
            <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold">{col.title}</h3>
              <Link href={col.href} className="text-xs font-bold text-brand-600 hover:text-brand-700">
                View All
              </Link>
            </div>
            <ul className="space-y-4">
              {col.products.map((p) => (
                <li key={p.id}>
                  <Link href={`/product/${p.slug}`} className="group flex items-center gap-3">
                    <ProductImage src={p.image} alt={p.name} category={p.categories[0]} sizes="72px" className="size-[72px] shrink-0 rounded-lg [&>span]:size-12 [&>span>svg]:size-6" />
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm leading-snug font-bold group-hover:text-brand-600">{p.name}</span>
                      <span className="mt-1 flex items-baseline gap-2">
                        <span className="text-[15px] font-bold">{formatPrice(p.price)}</span>
                        {p.regularPrice && <span className="text-xs text-muted line-through">{formatPrice(p.regularPrice)}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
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
          <h2 className="max-w-lg text-[28px] leading-tight font-bold sm:text-4xl">Can&apos;t find what you need? Message us.</h2>
          <p className="mt-3 max-w-md text-[15px] text-ink/70">
            Send a photo of the packet on WhatsApp. We will check stock, order it in, or put your weekly shop together for you.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`https://wa.me/${site.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Chat on WhatsApp
            </a>
            <a href={site.phoneHref} className="btn-outline">
              Call {site.phone}
            </a>
          </div>
        </div>
        <div className="relative min-h-[220px]">
          <Image src={unsplash("photo-1588964895597-cfccd6e2dbf9", 800, 560)} alt="" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
