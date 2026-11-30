import type { Metadata } from "next";
import { Suspense } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { unsplash } from "@/lib/utils";
import { maxWholesaleDiscount, WHOLESALE_TIERS } from "@/lib/wholesale";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Wholesale and bulk savings",
  description: `Save up to ${maxWholesaleDiscount}% when you buy selected rice, spices, pulses and cooking essentials in bulk.`,
  alternates: { canonical: "/wholesale" },
};

async function Results({ searchParams }: { searchParams: PageProps<"/wholesale">["searchParams"] }) {
  return <ProductListing path="/wholesale" searchParams={await searchParams} base={{ wholesale: true }} />;
}

export default function WholesalePage(props: PageProps<"/wholesale">) {
  const text = encodeURIComponent("Hello, I would like a wholesale price. I am looking for: ");
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Wholesale" }]}
        title="Buy in bulk and save"
        description={`Save up to ${maxWholesaleDiscount}% on selected groceries. You don't need a trade account.`}
        image={unsplash("photo-1758745464235-ccb8c1253074", 2000, 700)}
      />

      <section className="container-x pt-10">
        <div className="grid gap-6 rounded-2xl bg-brand-800 p-6 text-white sm:p-9 lg:grid-cols-[1fr_1.5fr] lg:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-[31px]">How it works</h2>
            <p className="mt-2 text-white/85">
              Add {WHOLESALE_TIERS[0].min} or more of the same wholesale product and the price drops in your basket. The more you add, the more you
              save. Savings depend on stock and can&apos;t be used with other offers.
            </p>
          </div>
          <ul className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {WHOLESALE_TIERS.map((t) => (
              <li key={t.min} className="rounded-xl border border-sun-400/70 px-2 py-5 text-center">
                <span className="block text-sm font-semibold text-white/85">{t.min} or more</span>
                <span className="mt-1 block text-xl font-bold text-sun-400 sm:text-3xl">Save {t.off}%</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x pt-12">
        <h2 className="mb-6 text-2xl font-bold sm:text-[31px]">Wholesale products</h2>
        <Suspense fallback={<ListingSkeleton />}>
          <Results searchParams={props.searchParams} />
        </Suspense>
      </section>

      <section className="container-x pt-14">
        <div className="flex flex-col gap-6 rounded-2xl bg-sun-100 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Need a larger quantity?</h2>
            <p className="mt-2 max-w-xl text-ink/75">
              If you&apos;re ordering for a restaurant, shop, event or community group, send us your list and we&apos;ll let you know what we can offer.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`https://wa.me/${site.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <MessageCircle className="size-4" /> Ask for a price
            </a>
            <a href={site.phoneHref} className="btn-outline">
              <Phone className="size-4" /> Call {site.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
