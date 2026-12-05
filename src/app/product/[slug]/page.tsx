import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarClock, Info, PackageCheck, ShieldCheck, Store, Truck } from "lucide-react";
import { getCategory, getProduct, getRelatedProducts, getStaticProductSlugs } from "@/lib/catalog";
import { brandName } from "@/lib/brand-names";
import { delivery, site } from "@/lib/site";
import { formatPrice, stripHtml } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Rail } from "@/components/ui/Rail";
import { Gallery } from "@/components/product/Gallery";
import { Price } from "@/components/product/Price";
import { ProductBadges } from "@/components/product/Badges";
import { ProductDatesPanel } from "@/components/product/ProductDates";
import { ComboPanel } from "@/components/combos/ComboPanel";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductCard } from "@/components/product/ProductCard";

export async function generateStaticParams() {
  const slugs = await getStaticProductSlugs(60);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Product not found" };
  const desc = p.description ? stripHtml(p.description).slice(0, 155) : `${p.name}${p.size ? ` (${p.size})` : ""}, ${formatPrice(p.price)}. Choose local delivery or click and collect.`;
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: desc, images: p.image ? [p.image] : undefined },
  };
}

const NON_FOOD = ["kitchenware", "household", "footwear"];

async function ProductDetail({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [category, related] = await Promise.all([getCategory(product.categories[0]), getRelatedProducts(product)]);

  const details = [
    ["Brand", product.brand ? brandName(product.brand) : null],
    ["Pack size", product.size],
    ["Sizes", product.sizes?.join(", ")],
    ["Category", category?.name],
    ["SKU", product.sku],
    ["VAT", product.vatIncluded ? "Price includes 20% VAT" : null],
  ].filter(([, v]) => v) as [string, string][];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    image: product.images?.length ? product.images : product.image ? [product.image] : undefined,
    description: product.description ? stripHtml(product.description) : undefined,
    category: category?.name,
    brand: product.brand ? { "@type": "Brand", name: brandName(product.brand) } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "GBP",
      price: product.price.toFixed(2),
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/product/${product.slug}`,
      seller: { "@type": "Organization", name: site.legalName },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="container-x pt-6">
        <Breadcrumbs
          items={[
            { label: "Shop", href: "/shop" },
            ...(category ? [{ label: category.name, href: `/category/${category.slug}` }] : []),
            { label: product.name },
          ]}
        />
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="relative lg:sticky lg:top-40 lg:self-start">
            <Gallery images={product.images?.length ? product.images : product.image ? [product.image] : []} name={product.name} category={product.categories[0]} size={product.size} />
            <ProductBadges product={product} className="absolute top-5 left-5 px-3 py-1.5 text-xs" />
            {product.imageNote && <p className="mt-3 text-center text-xs text-muted">{product.imageNote}</p>}
          </div>

          <div>
            {product.brand ? (
              <Link href={`/brands/${product.brand}`} className="text-sm font-bold text-brand-600 hover:text-brand-700">
                More from {brandName(product.brand)}
              </Link>
            ) : (
              category && (
                <Link href={`/category/${category.slug}`} className="text-sm font-bold text-brand-600 hover:text-brand-700">
                  {category.name}
                </Link>
              )
            )}
            <h1 className="mt-2 text-[31px] leading-[1.15] font-bold sm:text-[36px]">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm">
              {product.size && <span className="rounded-full bg-surface px-3 py-1 font-semibold">{product.size}</span>}
              {product.inStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
                  <span className="size-2 rounded-full bg-brand-500" />
                  {product.stock !== null && product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
                </span>
              ) : (
                <span className="rounded-full bg-sale/10 px-3 py-1 font-semibold text-sale">Out of stock</span>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <Price price={product.price} regularPrice={product.regularPrice} size="lg" />
              {product.regularPrice && (
                <p className="mt-1 text-sm font-semibold text-brand-700">You save {formatPrice(product.regularPrice - product.price)}</p>
              )}
              {product.offerText && (
                <p className="mt-3 rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm font-bold text-brand-700">{product.offerText}</p>
              )}
              <ComboPanel id={product.id} />
              <ProductDatesPanel dates={product.dates} />
              <BuyBox key={product.id} product={product} />
              <ul className="mt-5 grid gap-3 border-t border-line pt-5 text-[15px] sm:grid-cols-2">
                <li className="flex gap-2.5">
                  <Truck className="size-5 shrink-0 text-brand-600" />
                  <span>
                    <b className="block">Local delivery</b>
                    <span className="text-muted">Free over £{delivery.freeThreshold}, otherwise £{delivery.fee.toFixed(2)}</span>
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Store className="size-5 shrink-0 text-brand-600" />
                  <span>
                    <b className="block">Click and collect</b>
                    <span className="text-muted">Free from our {site.address.city} shop</span>
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <CalendarClock className="size-5 shrink-0 text-brand-600" />
                  <span>
                    <b className="block">Choose a slot</b>
                    <span className="text-muted">Pick a day and time at checkout</span>
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <ShieldCheck className="size-5 shrink-0 text-brand-600" />
                  <span>
                    <b className="block">Ways to pay</b>
                    <span className="text-muted">See the options at checkout</span>
                  </span>
                </li>
              </ul>
            </div>

            {details.length > 0 && (
              <div className="mt-8">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <PackageCheck className="size-5 text-brand-600" /> Product details
                </h2>
                <dl className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                  {details.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[130px_1fr] gap-4 px-4 py-3 text-sm">
                      <dt className="font-medium text-muted">{k}</dt>
                      <dd className="font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {product.description && (
              <div className="mt-8">
                <h2 className="text-lg font-bold">Description</h2>
                <div className="prose-wp mt-3" dangerouslySetInnerHTML={{ __html: product.description }} />
              </div>
            )}

            {!NON_FOOD.includes(product.categories[0]) && (
              <p className="mt-8 flex gap-2 rounded-2xl bg-brand-50 p-4 text-[15px] text-ink">
                <Info className="mt-0.5 size-4 shrink-0" />
                If you have a food allergy or intolerance, contact us for ingredient information before you order. Always check the label before use.
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x pt-20">
          <SectionHeading title="You may also like" href={category ? `/category/${category.slug}` : "/shop"} />
          <Rail autoplay>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Rail>
        </section>
      )}
    </>
  );
}

function ProductSkeleton() {
  return (
    <section className="container-x pt-6">
      <div className="h-5 w-64 animate-pulse rounded bg-surface" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="aspect-square animate-pulse rounded-2xl bg-surface" />
        <div className="space-y-4">
          <div className="h-4 w-32 animate-pulse rounded bg-surface" />
          <div className="h-10 w-4/5 animate-pulse rounded bg-surface" />
          <div className="h-56 animate-pulse rounded-2xl bg-white shadow-card" />
        </div>
      </div>
    </section>
  );
}

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetail params={props.params} />
    </Suspense>
  );
}
