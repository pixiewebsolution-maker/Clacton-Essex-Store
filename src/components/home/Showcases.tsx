import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { brandName } from "@/lib/brand-names";
import { getPicture } from "@/lib/pictures";
import { formatPrice, stripHtml } from "@/lib/utils";
import { AddToCart } from "@/components/product/AddToCart";
import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PopularTabs, type Tab } from "./PopularTabs";

/** Large studio photo that links to its category. */
function FeaturePhoto({ name, href, label }: { name: string; href: string; label: string }) {
  const src = getPicture(name);
  if (!src) return null;
  return (
    <Link href={href} aria-label={label} className="group relative lift block aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width:1280px) 740px, (min-width:1024px) 58vw, 100vw"
        className="object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.03]"
      />
    </Link>
  );
}

/* Kitchen and appliances ------------------------------------------------------ */
export function KitchenShowcase({ products }: { products: Product[] }) {
  const [lead, ...rest] = products;
  if (!lead) return null;
  return (
    <section className="container-x pt-20 sm:pt-28">
      <SectionHeading title="Kitchen and appliances" href="/category/kitchenware" linkLabel="See all kitchen" />

      <Reveal stagger className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <FeaturePhoto name="feature-kitchen" href="/category/kitchenware" label="Shop kitchen and appliances" />
        <div>
          {lead.brand && <p className="text-base font-semibold text-muted">{brandName(lead.brand)}</p>}
          <h3 className="mt-1 text-[28px] leading-[1.15] font-bold text-balance sm:text-[38px]">
            <Link href={`/product/${lead.slug}`} className="transition hover:text-brand-500">
              {lead.name}
            </Link>
          </h3>
          {lead.description && <p className="mt-4 line-clamp-4 max-w-md text-lg text-muted">{stripHtml(lead.description)}</p>}
          <p className="mt-6 text-[34px] leading-none font-bold">{formatPrice(lead.price)}</p>
          <div className="mt-7 max-w-xs">
            <AddToCart product={lead} />
          </div>
        </div>
      </Reveal>

      {rest.length > 0 && (
        <Reveal stagger className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
          {rest.slice(0, 5).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </Reveal>
      )}
    </section>
  );
}

/* Footwear --------------------------------------------------------------------- */
export function FootwearShowcase({ all, women, men, from }: { all: Product[]; women: Product[]; men: Product[]; from: number | null }) {
  if (!all.length) return null;
  const tabs: Tab[] = [
    { slug: "all", label: "All styles", href: "/category/footwear", products: all },
    { slug: "women", label: "Women's", href: "/category/footwear?for=women", products: women },
    { slug: "men", label: "Men's", href: "/category/footwear?for=men", products: men },
  ].filter((t) => t.products.length);

  return (
    <section aria-labelledby="footwear-heading" className="mt-20 bg-surface py-20 sm:mt-28 sm:py-28">
      <div className="container-x">
        <Reveal stagger className="grid items-center gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div className="max-lg:order-2">
            <h2 id="footwear-heading" className="text-[34px] leading-[1.08] text-balance sm:text-[52px]">
              Comfortable footwear for every day
            </h2>
            <p className="mt-5 max-w-md text-lg text-muted">Sandals and slip-ons for women and men, from Nexo, Stylo, Kasilas, Helixo and Ebaxo.</p>
            {from !== null && <p className="mt-5 text-2xl font-bold">From {formatPrice(from)}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              {women.length > 0 && (
                <Link href="/category/footwear?for=women" className="btn-primary">
                  Shop women&apos;s
                </Link>
              )}
              {men.length > 0 && (
                <Link href="/category/footwear?for=men" className="btn-outline">
                  Shop men&apos;s
                </Link>
              )}
            </div>
          </div>
          <FeaturePhoto name="feature-footwear" href="/category/footwear" label="Shop footwear" />
        </Reveal>

        <Reveal className="mt-16 sm:mt-20">
          <PopularTabs title="Find your pair" tabs={tabs} />
          <div className="mt-10 text-center">
            <Link href="/category/footwear" className="btn-outline">
              See all footwear
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
