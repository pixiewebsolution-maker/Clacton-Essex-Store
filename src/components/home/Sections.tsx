import Image from "next/image";
import Link from "next/link";
import { BadgePoundSterling, MessageCircle, Phone, ShieldCheck, Store, Truck } from "lucide-react";
import type { Brand, Category, Product } from "@/lib/types";
import { categoryPhoto, mainFirst } from "@/lib/category-meta";
import { delivery, site } from "@/lib/site";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Rail } from "@/components/ui/Rail";
import { BrandTile } from "@/components/brand/BrandTile";
import { ProductCard } from "@/components/product/ProductCard";

/* Shop by category ---------------------------------------------------------- */
export function CategorySection({ categories }: { categories: Category[] }) {
  return (
    <section className="container-x pt-20 sm:pt-28">
      <SectionHeading title="Shop by category" href="/shop" linkLabel="See all products" />
      <Reveal as="ul" stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {mainFirst(categories).map((c) => (
          <li key={c.slug}>
            <Link href={`/category/${c.slug}`} className="lift group flex h-full flex-col overflow-hidden rounded-2xl bg-white">
              <span className="relative block aspect-square overflow-hidden">
                <Image
                  src={c.image ?? categoryPhoto(c.slug, 640, 640)}
                  alt=""
                  fill
                  sizes="(min-width:1024px) 300px, (min-width:768px) 32vw, 47vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              </span>
              <span className="flex flex-1 items-center px-4 py-4 text-[16px] leading-[1.25] font-semibold transition group-hover:text-brand-500 sm:px-5 sm:py-5 sm:text-lg">
                {c.name}
              </span>
            </Link>
          </li>
        ))}
      </Reveal>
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
    <section className="container-x pt-20 sm:pt-28">
      <SectionHeading title="Shop by brand" href="/brands" linkLabel="See all brands" />
      {/* The list is shown twice so it can loop without a gap. The copy is hidden from screen readers and keyboards. */}
      <Reveal className="marquee -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="marquee-group" aria-hidden={copy === 1 || undefined} inert={copy === 1}>
              {list.map((b) => (
                <li key={b.slug} className="w-40 shrink-0 sm:w-48">
                  <BrandTile brand={b} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* Product rail section ------------------------------------------------------ */
export function ProductRailSection({ title, href, linkLabel, products }: { title: string; href: string; linkLabel?: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x pt-20 sm:pt-28">
      <SectionHeading title={title} href={href} linkLabel={linkLabel} />
      {/* A few products fill the row. More than that scroll sideways. */}
      {products.length <= 4 ? (
        <Reveal stagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </Reveal>
      ) : (
        <Reveal>
          <Rail>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Rail>
        </Reveal>
      )}
    </section>
  );
}

/* Wholesale accounts ---------------------------------------------------------- */
export function WholesaleSection() {
  const steps = ["Fill in a short form", "We review your application", "Log in for bulk discounts"];
  return (
    <section className="mt-20 bg-brand-700 py-20 text-white sm:mt-28 sm:py-28">
      <Reveal stagger className="container-x grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <h2 className="text-[34px] leading-[1.08] text-balance sm:text-[52px]">Buying for your business?</h2>
          <p className="mt-5 max-w-lg text-lg text-white/80">
            Apply for a wholesale account. If you&apos;re approved, you&apos;ll get discounts when you buy selected products in bulk.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/wholesale#apply" className="btn h-12 bg-white px-7 text-brand-700 hover:bg-brand-100">
              Apply for an account
            </Link>
            <Link href="/wholesale/login" className="btn h-12 border border-white/50 px-7 text-white hover:bg-white hover:text-brand-700">
              Log in
            </Link>
          </div>
        </div>
        <ol className="divide-y divide-white/20 border-y border-white/20">
          {steps.map((step, i) => (
            <li key={step} className="flex items-center gap-6 py-6 text-lg font-semibold sm:text-xl">
              <span className="w-6 text-2xl font-bold text-brand-300">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

/* Delivery and help ------------------------------------------------------------ */
export function TrustTiles() {
  const items = [
    { icon: Truck, title: "Local delivery", text: `Free on orders over £${delivery.freeThreshold} to ${delivery.areas.join(", ")} postcodes.` },
    { icon: Store, title: "Click and collect", text: `Order online and collect free from ${site.address.line1}.` },
    { icon: BadgePoundSterling, title: "Wholesale accounts", text: "Approved businesses get discounts when they buy selected products in bulk." },
    { icon: ShieldCheck, title: "Help when you need it", text: "Call or message the shop about a product or your order." },
  ];
  return (
    <section className="container-x pt-20 sm:pt-28">
      <Reveal as="ul" stagger className="grid gap-x-10 gap-y-10 border-y border-line py-12 sm:grid-cols-2 sm:py-16 lg:grid-cols-4">
        {items.map((f) => (
          <li key={f.title}>
            <f.icon className="size-8 text-brand-500" strokeWidth={1.75} />
            <p className="mt-4 text-lg font-semibold">{f.title}</p>
            <p className="mt-1.5 text-base text-muted">{f.text}</p>
          </li>
        ))}
      </Reveal>
    </section>
  );
}

/* Help banner ---------------------------------------------------------------- */
export function HelpBanner() {
  const text = encodeURIComponent("Hello, I am looking for a product.");
  return (
    <section className="container-x pt-20 sm:pt-28">
      <Reveal className="rounded-2xl bg-brand-50 px-6 py-14 text-center sm:px-10 sm:py-20">
        <h2 className="mx-auto max-w-2xl text-[32px] leading-[1.1] text-balance sm:text-[48px]">Can&apos;t find what you&apos;re looking for?</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-balance text-muted">
          Send us the product name or a photo of the pack on WhatsApp and we&apos;ll let you know whether we can supply it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={`https://wa.me/${site.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <MessageCircle className="size-5" /> Message us on WhatsApp
          </a>
          <a href={site.phoneHref} className="btn-outline">
            <Phone className="size-5" /> Call {site.phone}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
