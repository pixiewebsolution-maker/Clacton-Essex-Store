import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Gift, Scissors, Wallet } from "lucide-react";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";
import { hrefWith } from "@/lib/query";
import { unsplash, cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Wallet Savers & offers",
  description: "This week's price cuts, multi-buys and Wallet Saver deals on Kerala and South Indian groceries.",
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
        crumbs={[{ label: "Wallet Savers" }]}
        title="Wallet Savers and Offers"
        description="Price cuts, multi buys and short dated bargains on the brands you already love."
        image={unsplash("photo-1784382265423-d5b445f04405", 2000, 700)}
      />
      <section className="container-x pt-10">
        <Suspense fallback={<ListingSkeleton />}>
          <Results searchParams={props.searchParams} />
        </Suspense>
      </section>
    </>
  );
}
