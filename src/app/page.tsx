import { Suspense } from "react";
import { getHomeBanners } from "@/lib/home-banners";
import { getBrands, getCategories, getPosts, getProducts } from "@/lib/catalog";
import { getComboOffers } from "@/lib/combos-server";
import { getDailyFreshProducts } from "@/lib/daily-fresh";
import { site } from "@/lib/site";
import { ComboOffers } from "@/components/combos/ComboOffers";
import { ChristmasShop } from "@/components/home/ChristmasShop";
import { ChristmasTreatsSection } from "@/components/home/ChristmasTreats";
import { EnjoySoonSection } from "@/components/home/EnjoySoon";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { PopularTabs, type Tab } from "@/components/home/PopularTabs";
import { PromoBanner } from "@/components/home/PromoBanner";
import { RecipeCard } from "@/components/home/RecipeCard";
import {
  BrandSection,
  CategorySection,
  HelpBanner,
  ProductRailSection,
  TrustTiles,
  WholesaleSection,
} from "@/components/home/Sections";
import { FootwearShowcase, KitchenShowcase } from "@/components/home/Showcases";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const TABS = [
  { slug: "rice", label: "Rice" },
  { slug: "breakfast", label: "Breakfast" },
  { slug: "spices-masalas", label: "Spices" },
  { slug: "snacks-sweets", label: "Snacks" },
  { slug: "fish-meat", label: "Fish & meat" },
];

export default async function HomePage() {
  const [combos, banners, categories, brands, offers, popular, kitchen, footwear, cheapestShoe, fresh, posts, ...tabResults] = await Promise.all([
    getComboOffers(),
    getHomeBanners(),
    getCategories(),
    getBrands(),
    getProducts({ deals: true, inStock: true, sort: "discount", perPage: 10 }),
    getProducts({ inStock: true, sort: "popular", perPage: 10 }),
    getProducts({ category: "kitchenware", inStock: true, perPage: 6 }),
    getProducts({ category: "footwear", inStock: true, perPage: 10 }),
    getProducts({ category: "footwear", inStock: true, sort: "price-asc", perPage: 1 }),
    getDailyFreshProducts(),
    getPosts(3),
    ...TABS.map((t) => getProducts({ category: t.slug, inStock: true, perPage: 10 })),
  ]);

  const tabs: Tab[] = [
    { slug: "all", label: "All", href: "/shop", products: popular.items },
    ...TABS.map((t, i) => ({ ...t, href: `/category/${t.slug}`, products: tabResults[i].items })),
  ].filter((t) => t.products.length);

  return (
    <>
      <h1 className="sr-only">
        {site.name}: Asian groceries, kitchenware and footwear in {site.address.city}
      </h1>
      <HeroCarousel banners={banners} />
      <ChristmasShop />
      <KitchenShowcase products={kitchen.items} />
      <FootwearShowcase products={footwear.items} from={cheapestShoe.items[0]?.price ?? null} />
      <Suspense>
        <ChristmasTreatsSection />
      </Suspense>
      <ProductRailSection title="Daily fresh" href="/category/breakfast" linkLabel="Shop breakfast" products={fresh} />
      <Suspense>
        <EnjoySoonSection />
      </Suspense>
      <CategorySection categories={categories} />
      <PromoBanner />
      <ComboOffers offers={combos} home />
      <ProductRailSection title="Current offers" href="/deals" linkLabel="See all offers" products={offers.items} />
      <WholesaleSection />

      {tabs.length > 0 && (
        <section className="container-x pt-20 sm:pt-28">
          <Reveal>
            <PopularTabs title="Popular products" tabs={tabs} />
          </Reveal>
        </section>
      )}

      <BrandSection brands={brands} />

      {posts.length > 0 && (
        <section className="container-x pt-20 sm:pt-28">
          <SectionHeading title="Recipes" href="/recipes" linkLabel="See all recipes" />
          <Reveal stagger className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <RecipeCard key={p.slug} post={p} />
            ))}
          </Reveal>
        </section>
      )}

      <TrustTiles />
      <HelpBanner />
    </>
  );
}
