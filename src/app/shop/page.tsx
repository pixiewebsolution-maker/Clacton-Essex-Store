import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";
import { unsplash } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop all groceries",
  description: "Browse every product: rice, atta, spices, snacks, pickles, fresh fish, vegetables and kitchenware.",
};

async function Heading({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  return (
    <PageHeader
      title={q ? `Results for "${q}"` : "Shop All Groceries"}
      crumbs={[{ label: "Shop", href: "/shop" }, ...(q ? [{ label: `Search: ${q}` }] : [])]}
      image={unsplash("photo-1542838132-92c53300491e", 2000, 700)}
    />
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  return <ProductListing path="/shop" searchParams={await searchParams} />;
}

export default function ShopPage(props: PageProps<"/shop">) {
  return (
    <>
      <Suspense fallback={<div className="h-[260px] animate-pulse bg-brand-900 sm:h-[320px] lg:h-[360px]" />}>
        <Heading searchParams={props.searchParams} />
      </Suspense>
      <section className="container-x pt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <Results searchParams={props.searchParams} />
        </Suspense>
      </section>
    </>
  );
}
