import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Gift, Scissors, Wallet } from "lucide-react";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";
import { hrefWith } from "@/lib/query";
import { unsplash, cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Offers",
  description: "See current price cuts, Wallet Savers and multi-buy offers on Kerala and South Indian groceries.",
};

const FILTERS = [
  { badge: null, label: "All offers", icon: Gift },
  { badge: "wallet-saver", label: "Wallet Savers", icon: Wallet },
  { badge: "price-cutter", label: "Price Cutters", icon: Scissors },
  { badge: "special-offer", label: "Multi-buys", icon: Gift },
] as const;

async function Results({ searchParams }: { searchParams: PageProps<"/deals">["searchParams"] }) {
  const sp = await searchParams;
  return (
    <>
      <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {FILTERS.map((f) => {
          const active = (sp.badge ?? null) === f.badge;
          return (
            <Link key={f.label} href={hrefWith("/deals", sp, { badge: f.badge })} scroll={false} className={cn("chip shrink-0", active && "chip-active")}>
              <f.icon className="size-4" /> {f.label}
            </Link>
          );
        })}
      </div>
      <ProductListing path="/deals" searchParams={sp} base={{ deals: true, sort: "discount" }} />
    </>
  );
}

export default function DealsPage(props: PageProps<"/deals">) {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Offers" }]}
        title="Offers"
        description="Current price cuts, Wallet Savers and multi-buys, while stocks last."
        image={unsplash("photo-1682490301133-db17d61a5324", 2000, 700)}
      />
      <section className="container-x pt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <Results searchParams={props.searchParams} />
        </Suspense>
      </section>
    </>
  );
}
