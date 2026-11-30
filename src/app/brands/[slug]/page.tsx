import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getBrand, getBrands } from "@/lib/catalog";
import { categoryBanner, categoryMeta } from "@/lib/category-meta";
import type { BrandGroup } from "@/lib/types";
import { unsplash } from "@/lib/utils";
import { BrandMark } from "@/components/brand/BrandTile";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";

const BANNERS: Record<BrandGroup, string> = {
  food: unsplash("photo-1758745464235-ccb8c1253074", 2000, 700),
  kitchen: categoryBanner("kitchenware"),
  footwear: categoryBanner("footwear"),
};

export async function generateStaticParams() {
  const brands = (await getBrands()).filter((b) => b.count > 0);
  // Next needs at least one path to prerender, even before any brands exist in WooCommerce.
  return brands.length ? brands.map((b) => ({ slug: b.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrand(slug);
  if (!brand?.count) return { title: "Brand not found" };
  return {
    title: brand.name,
    description: `Shop ${brand.name} online. ${brand.blurb} Local delivery in Essex, or click and collect.`,
    alternates: { canonical: `/brands/${brand.slug}` },
  };
}

async function Header({ params }: { params: PageProps<"/brands/[slug]">["params"] }) {
  const brand = await getBrand((await params).slug);
  if (!brand?.count) notFound();
  return (
    <PageHeader
      crumbs={[{ label: "Brands", href: "/brands" }, { label: brand.name }]}
      title={brand.name}
      description={brand.blurb}
      image={BANNERS[brand.group]}
      light={brand.group === "food" ? undefined : categoryMeta(brand.group === "kitchen" ? "kitchenware" : "footwear").banner}
    >
      {brand.logo && <BrandMark brand={brand} className="mt-6 h-20 w-44 rounded-xl p-4" />}
    </PageHeader>
  );
}

async function Results(props: PageProps<"/brands/[slug]">) {
  const [{ slug }, sp] = await Promise.all([props.params, props.searchParams]);
  const brand = await getBrand(slug);
  if (!brand?.count) notFound();
  return <ProductListing path={`/brands/${slug}`} searchParams={sp} base={{ brands: [slug] }} />;
}

export default function BrandPage(props: PageProps<"/brands/[slug]">) {
  return (
    <>
      <Suspense fallback={<div className="h-[260px] animate-pulse bg-brand-900 sm:h-[320px] lg:h-[360px]" />}>
        <Header params={props.params} />
      </Suspense>
      <section className="container-x pt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <Results {...props} />
        </Suspense>
      </section>
    </>
  );
}
