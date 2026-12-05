import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Gift, Scissors, Wallet } from "lucide-react";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ComboOffers } from "@/components/combos/ComboOffers";
import { getComboOffers } from "@/lib/combos-server";
import { hrefWith } from "@/lib/query";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Offers",
  description: "Mix and match offers, price cuts, Wallet Savers and multi-buys from across the shop, updated regularly.",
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

export default async function DealsPage(props: PageProps<"/deals">) {
  const offers = await getComboOffers();
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Offers" }]}
        title="Current offers"
        description="Savings across the shop, while stocks last."
        banner="page-offers"
      />
      <ComboOffers offers={offers} />
      <section className={offers.length ? "container-x pt-20" : "container-x pt-10"}>
        {offers.length > 0 && <SectionHeading title="More offers" />}
        <Suspense fallback={<ListingSkeleton />}>
          <Results searchParams={props.searchParams} />
        </Suspense>
      </section>
    </>
  );
}
