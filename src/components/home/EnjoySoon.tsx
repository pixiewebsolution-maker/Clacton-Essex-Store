import Link from "next/link";
import { getProducts } from "@/lib/catalog";
import { getToday } from "@/lib/today";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/product/ProductCard";

/**
 * Products that are best enjoyed soon, with the soonest dates first. Put this inside <Suspense>: it uses
 * today's date, so it's made fresh for each visit. It isn't shown when there are no products to include.
 */
export async function EnjoySoonSection() {
  const { items, total } = await getProducts({ soonFrom: await getToday(), sort: "soonest", perPage: 4 });
  if (!items.length) return null;
  return (
    <section aria-labelledby="enjoy-soon-heading" className="container-x pt-20 sm:pt-28">
      <div className="grid gap-8 lg:grid-cols-[1fr_2.7fr] lg:gap-12">
        <Reveal className="lg:pt-2">
          <h2 id="enjoy-soon-heading" className="text-[34px] leading-[1.08] text-balance sm:text-[46px]">
            Enjoy soon
          </h2>
          <p className="mt-4 max-w-md text-lg text-muted">Great picks for your next few meals. Each one shows its date, so it&apos;s easy to plan.</p>
          <Link href="/shop?soon=1" className="btn-primary mt-7">
            {total > items.length ? `See all ${total} picks` : "See these picks"}
          </Link>
        </Reveal>
        <Reveal stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
