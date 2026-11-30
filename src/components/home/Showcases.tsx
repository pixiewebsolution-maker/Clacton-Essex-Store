import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { brandName } from "@/lib/brand-names";
import { formatPrice, stripHtml } from "@/lib/utils";
import { AddToCart } from "@/components/product/AddToCart";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductImage } from "@/components/product/ProductImage";
import { PopularTabs, type Tab } from "./PopularTabs";

/* Kitchen and appliances ------------------------------------------------------ */
export function KitchenShowcase({ products }: { products: Product[] }) {
  const [lead, ...rest] = products;
  if (!lead) return null;
  return (
    <section aria-labelledby="kitchen-heading" className="mt-16 bg-sun-400 py-12 sm:py-16">
      <div className="container-x">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="kitchen-heading" className="text-[34px] leading-[1.1] font-bold text-balance text-ink sm:text-[48px]">
              Kitchen and appliances
            </h2>
            <p className="mt-3 text-lg text-ink/80">
              From mixer grinders to puttu makers and idli cookers, find what you need to make your Kerala favourites at home.
            </p>
          </div>
          <Link href="/category/kitchenware" className="btn h-12 w-fit bg-brand-800 px-7 text-base text-white hover:bg-brand-900">
            Shop all kitchen <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.55fr] lg:gap-5">
          <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white p-6 sm:p-8">
            <Link href={`/product/${lead.slug}`} tabIndex={-1} aria-hidden className="block flex-1">
              <ProductImage
                src={lead.image}
                alt=""
                category={lead.categories[0]}
                sizes="(min-width:1024px) 480px, 90vw"
                className="h-[280px] w-full sm:h-[360px] lg:h-full lg:min-h-[400px]"
              />
            </Link>
            <div className="mt-5 sm:flex sm:items-end sm:justify-between sm:gap-6">
              <div>
                {lead.brand && <p className="text-sm font-semibold text-muted">{brandName(lead.brand)}</p>}
                <h3 className="text-2xl leading-tight font-bold">
                  <Link href={`/product/${lead.slug}`} className="hover:text-brand-600">
                    {lead.name}
                  </Link>
                </h3>
                {lead.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{stripHtml(lead.description)}</p>}
                <p className="mt-2 text-3xl font-bold text-brand-700">{formatPrice(lead.price)}</p>
              </div>
              <div className="mt-4 w-full sm:mt-0 sm:w-48 sm:shrink-0">
                <AddToCart product={lead} />
              </div>
            </div>
          </article>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {rest.slice(0, 5).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
            <Link
              href="/category/kitchenware"
              className="group flex min-h-[220px] flex-col justify-between rounded-xl bg-brand-800 p-5 text-white transition hover:bg-brand-900"
            >
              <span className="text-2xl leading-tight font-bold">See all kitchen products</span>
              <span className="grid size-12 place-items-center self-end rounded-full bg-sun-400 text-ink transition group-hover:translate-x-1">
                <ArrowRight className="size-6" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Footwear --------------------------------------------------------------------- */
const LINE_UP = ["nexo-6132-beige", "nexo-4007-black", "stylo-2006-red", "nexo-8015-blue"];

export function FootwearShowcase({ all, women, men, from }: { all: Product[]; women: Product[]; men: Product[]; from: number | null }) {
  if (!all.length) return null;
  const tabs: Tab[] = [
    { slug: "all", label: "All styles", href: "/category/footwear", products: all },
    { slug: "women", label: "Women's", href: "/category/footwear?for=women", products: women },
    { slug: "men", label: "Men's", href: "/category/footwear?for=men", products: men },
  ].filter((t) => t.products.length);

  return (
    <section aria-labelledby="footwear-heading" className="overflow-hidden bg-[#f7e3cb] py-12 sm:py-16">
      <div className="container-x">
        <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-10">
          <div>
            <h2 id="footwear-heading" className="text-[34px] leading-[1.1] font-bold text-balance text-ink sm:text-[48px]">
              Comfortable footwear for every day
            </h2>
            <p className="mt-3 max-w-md text-lg text-ink/80">
              Sandals and slip-ons for women and men, from Nexo, Stylo, Kasilas, Helixo and Ebaxo.
            </p>
            {from !== null && <p className="mt-4 text-2xl font-bold text-sale">From {formatPrice(from)}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {women.length > 0 && (
                <Link href="/category/footwear?for=women" className="btn h-12 bg-brand-800 px-7 text-base text-white hover:bg-brand-900">
                  Shop women&apos;s
                </Link>
              )}
              {men.length > 0 && (
                <Link href="/category/footwear?for=men" className="btn h-12 border-2 border-brand-800 px-7 text-base text-brand-800 hover:bg-brand-800 hover:text-white">
                  Shop men&apos;s
                </Link>
              )}
            </div>
          </div>
          <div aria-hidden className="grid grid-cols-4 gap-1 sm:gap-3">
            {LINE_UP.map((name, i) => (
              <div key={name} className={i % 2 ? "lg:translate-y-6" : "lg:-translate-y-4"}>
                <Image
                  src={`/categories/cutout-${name}.webp`}
                  alt=""
                  width={700}
                  height={900}
                  sizes="(min-width:1024px) 230px, 30vw"
                  className="h-[150px] w-full object-contain sm:h-[260px] lg:h-[320px] [filter:drop-shadow(0_16px_12px_rgb(90_45_15/0.35))]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 lg:mt-14">
          <PopularTabs title="Find your pair" tabs={tabs} />
          <div className="mt-8 text-center">
            <Link href="/category/footwear" className="btn h-12 bg-brand-800 px-8 text-base text-white hover:bg-brand-900">
              See all footwear <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
