import type { Metadata } from "next";
import { getBrands } from "@/lib/catalog";
import type { BrandGroup } from "@/lib/types";
import { BrandTile } from "@/components/brand/BrandTile";
import { Reveal } from "@/components/ui/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";
import { HelpBanner } from "@/components/home/Sections";

export const metadata: Metadata = {
  title: "Brands",
  description: "Shop by brand, including Periyar, Pavizham, Brahmins, Ajmi, Palat, Sreeram, Preethi, Nexo and Stylo.",
  alternates: { canonical: "/brands" },
};

const GROUPS: { group: BrandGroup; title: string; text: string }[] = [
  { group: "food", title: "Food brands", text: "Rice, breakfast mixes, spices, snacks and everyday essentials." },
  { group: "kitchen", title: "Kitchen and appliance brands", text: "Mixer grinders, steamers, pressure cookers and cookware." },
  { group: "footwear", title: "Footwear brands", text: "Sandals and comfortable shoes for everyday wear." },
];

export default async function BrandsPage() {
  const brands = (await getBrands()).filter((b) => b.count > 0);
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Brands" }]}
        title="Shop by brand"
        description="Find the food, kitchen and footwear brands you know."
        banner="page-brands"
      />

      <div className="container-x pt-8">
        <nav aria-label="Brand groups" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {GROUPS.map((g) => (
            <a key={g.group} href={`#${g.group}`} className="chip shrink-0">
              {g.title}
            </a>
          ))}
        </nav>
      </div>

      {GROUPS.map((g) => {
        const list = brands
          .filter((b) => b.group === g.group)
          .sort((a, b) => Number(b.main) - Number(a.main));
        if (!list.length) return null;
        return (
          <section key={g.group} id={g.group} className="container-x scroll-mt-28 pt-16">
            <h2 className="text-[28px] leading-[1.1] sm:text-[38px]">{g.title}</h2>
            <p className="mt-1 text-muted">{g.text}</p>
            <Reveal stagger className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
              {list.map((b) => (
                <BrandTile key={b.slug} brand={b} />
              ))}
            </Reveal>
          </section>
        );
      })}

      <p className="container-x pt-8 text-xs text-muted">
        Brand names and logos belong to their owners and are shown only to identify their products.
      </p>
      <HelpBanner />
    </>
  );
}
