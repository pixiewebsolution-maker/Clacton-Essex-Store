import { getProducts } from "@/lib/catalog";
import { dealLabel, offerEndDate, type ComboOffer } from "@/lib/combos";
import { ProductCard } from "@/components/product/ProductCard";
import { Rail } from "@/components/ui/Rail";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** The Offers page's mix-and-match section: each combo offer with its products. Links in the basket jump to #offer-<slug>. */
export async function ComboOffers({ offers }: { offers: ComboOffer[] }) {
  const lists = await Promise.all(offers.map((o) => getProducts({ ids: o.productIds, perPage: 60 })));
  const shown = offers.map((offer, i) => ({ offer, products: lists[i].items })).filter((o) => o.products.length);
  if (!shown.length) return null;

  return (
    <section className="container-x pt-10">
      <SectionHeading title="Mix and match" className="mb-3 sm:mb-4" />
      <p className="max-w-2xl text-[17px] text-muted">
        Choose any products from the same offer. Your basket works out the best price, and never charges more than the normal prices.
      </p>
      {shown.map(({ offer, products }) => (
        <div key={offer.id} id={`offer-${offer.slug}`} className="scroll-mt-40 pt-10">
          <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <h3 className="text-2xl font-bold text-ink">{offer.title}</h3>
            <span className="rounded-md bg-brand-500 px-2.5 py-1 text-[15px] font-bold text-white">{dealLabel(offer.deal)}</span>
            {offer.ends && <span className="text-sm font-semibold text-muted">Ends {offerEndDate(offer.ends)}</span>}
          </div>
          {/* A few products fill the row. More than that scroll sideways. */}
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
        </div>
      ))}
    </section>
  );
}
