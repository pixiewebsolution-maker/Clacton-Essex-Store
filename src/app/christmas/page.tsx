import type { Metadata } from "next";
import { ProductCard } from "@/components/product/ProductCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { getChristmasProducts } from "@/lib/christmas";

export const metadata: Metadata = {
  title: "Christmas treats",
  description: "Plum cakes, sweets and nuts for the festive table, with gifts for family and friends.",
};

export default async function ChristmasPage() {
  const products = await getChristmasProducts();
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Christmas treats" }]}
        title="Christmas treats"
        description="Treats for the festive table, from rich plum cakes to sweets and nuts."
        banner="page-christmas"
      />
      <section className="container-x pt-10">
        {products.length ? (
          <Reveal stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Reveal>
        ) : (
          <p className="text-lg text-muted">Our Christmas treats have sold out for now. Take a look around the rest of the shop.</p>
        )}
      </section>
    </>
  );
}
