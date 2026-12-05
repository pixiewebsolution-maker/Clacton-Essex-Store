import { getProducts } from "@/lib/catalog";
import { dealLabel, offerEndDate, type ComboOffer } from "@/lib/combos";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/product/ProductCard";
import { Rail } from "@/components/ui/Rail";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** The home page shows this many offers. The Offers page shows them all. */
const HOME_LIMIT = 3;

/**
 * Each combo offer with its products. On the Offers page, links in the basket jump to #offer-<slug>.
 * `home` gives it the home page's spacing and a link to the Offers page.
 */
export async function ComboOffers({ offers, home }: { offers: ComboOffer[]; home?: boolean }) {
  const chosen = home ? offers.slice(0, HOME_LIMIT) : offers;
  const lists = await Promise.all(chosen.map((o) => getProducts({ ids: o.productIds, perPage: 60, inStock: home || undefined })));
  const shown = chosen.map((offer, i) => ({ offer, products: lists[i].items })).filter((o) => o.products.length);
  if (!shown.length) return null;

  return (
    <section className={cn("container-x", home ? "pt-20 sm:pt-28" : "pt-10")}>
      <SectionHeading
        title="Mix and match"
        href={home ? "/deals" : undefined}
        linkLabel={offers.length > shown.length ? "See every offer" : "See all offers"}
        className="mb-3 sm:mb-4"
      />
      <p className="max-w-2xl text-[17px] text-muted">
        Choose any products from the same offer. Your basket works out the best price, and never charges more than the normal prices.
      </p>
      {shown.map(({ offer, products }) => (
        <div key={offer.id} id={home ? undefined : `offer-${offer.slug}`} className="scroll-mt-40 pt-10">
          <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 className="text-2xl font-bold text-ink">{offer.title}</h3>
            <span className="rounded-md bg-brand-500 px-2.5 py-1 text-[15px] font-bold text-white">{dealLabel(offer.deal)}</span>
            {offer.ends && <span className="text-sm font-semibold text-muted">Ends {offerEndDate(offer.ends)}</span>}
          </div>
          {/* A few products fill the row. More than that scroll sideways. */}
          <Reveal>
            {products.length <= 4 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <Rail>
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </Rail>
            )}
          </Reveal>
        </div>
      ))}
    </section>
  );
}
