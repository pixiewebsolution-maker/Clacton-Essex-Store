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

/** Large poster picture that links to its category. It has words and a band near its edges, so it is never cropped or zoomed. */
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
        className="object-cover"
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
      <SectionHeading title="Cookware and appliances" href="/category/kitchenware" linkLabel="Shop all kitchen" />

      <Reveal stagger className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <FeaturePhoto name="feature-kitchen" href="/category/kitchenware" label="Shop cookware and appliances" />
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
export function FootwearShowcase({ products, from }: { products: Product[]; from: number | null }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="footwear-heading" className="mt-20 bg-surface py-20 sm:mt-28 sm:py-28">
      <div className="container-x">
        <Reveal stagger className="grid items-center gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div className="max-lg:order-2">
            <h2 id="footwear-heading" className="text-[34px] leading-[1.08] text-balance sm:text-[52px]">
              Footwear for every day
            </h2>
            <p className="mt-5 max-w-md text-lg text-muted">Comfortable styles to see you through the week.</p>
            {from !== null && <p className="mt-5 text-2xl font-bold">From {formatPrice(from)}</p>}
            <Link href="/category/footwear" className="btn-primary mt-7">
              Shop footwear
            </Link>
          </div>
          <FeaturePhoto name="feature-footwear" href="/category/footwear" label="Shop footwear" />
        </Reveal>

        <div className="mt-16 sm:mt-20">
          <SectionHeading title="Find your pair" href="/category/footwear" linkLabel="See all footwear" />
          <Reveal stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
            {products.slice(0, 10).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
