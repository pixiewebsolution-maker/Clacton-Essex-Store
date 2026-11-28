import { getCategories, getPosts, getProducts } from "@/lib/catalog";
import { discountPercent } from "@/lib/utils";
import { HeroCarousel, type Slide } from "@/components/home/HeroCarousel";
import { PopularTabs, type Tab } from "@/components/home/PopularTabs";
import { RecipeCard } from "@/components/home/RecipeCard";
import {
  CategorySection,
  DailyBestSells,
  HelpBanner,
  OfferBanners,
  ProductColumns,
  ProductRailSection,
  PromoPair,
  TrustStrip,
} from "@/components/home/Sections";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const SLIDES: Slide[] = [
  {
    title: "Fresh Groceries Delivered to Your Doorstep",
    text: "Kerala and South Indian groceries, fresh vegetables and everyday essentials from our Clacton store.",
    primary: { label: "Shop Now", href: "/shop" },
    secondary: { label: "View Offers", href: "/deals" },
    photo: "photo-1542838132-92c53300491e",
  },
  {
    title: "Wallet Savers on Everyday Staples",
    text: "Weekly price drops on rice, atta, pulses, spices and kitchen essentials.",
    primary: { label: "Shop Offers", href: "/deals" },
    secondary: { label: "Browse Rice", href: "/category/rice" },
    photo: "photo-1716816211590-c15a328a5ff0",
  },
  {
    title: "Fresh Fish, Every Week",
    text: "Pearlspot, mackerel, sardines, prawns and more, chilled or fresh frozen.",
    primary: { label: "Shop Fish", href: "/category/fish-seafood" },
    secondary: { label: "Vegetables", href: "/category/fresh-vegetables" },
    photo: "photo-1507991426709-5bbee2c6a189",
  },
  {
    title: "Puttu, Appam and Dosa Mornings",
    text: "Podi, batter mixes, porotta and payasam mixes for a proper Kerala breakfast.",
    primary: { label: "Shop Breakfast", href: "/category/breakfast" },
    photo: "photo-1694849789325-914b71ab4075",
  },
];

const TABS = [
  { slug: "rice", label: "Rice" },
  { slug: "snacks-sweets", label: "Snacks" },
  { slug: "spices-masalas", label: "Spices" },
  { slug: "breakfast", label: "Breakfast" },
  { slug: "pickles", label: "Pickles" },
  { slug: "fish-seafood", label: "Fresh Fish" },
];

export default async function HomePage() {
  const [categories, deals, popular, newest, wallet, kitchen, vegCheapest, fishCheapest, posts, ...tabResults] = await Promise.all([
    getCategories(),
    getProducts({ deals: true, inStock: true, sort: "discount", perPage: 10 }),
    getProducts({ inStock: true, sort: "popular", perPage: 10 }),
    getProducts({ inStock: true, sort: "newest", perPage: 3 }),
    getProducts({ badge: "wallet-saver", inStock: true, perPage: 3 }),
    getProducts({ category: "kitchenware", inStock: true, perPage: 3 }),
    getProducts({ category: "fresh-vegetables", inStock: true, sort: "price-asc", perPage: 1 }),
    getProducts({ category: "fish-seafood", inStock: true, sort: "price-asc", perPage: 1 }),
    getPosts(3),
    ...TABS.map((t) => getProducts({ category: t.slug, inStock: true, perPage: 10 })),
  ]);

  const tabs: Tab[] = [
    { slug: "all", label: "All Products", href: "/shop", products: popular.items },
    ...TABS.map((t, i) => ({ ...t, href: `/category/${t.slug}`, products: tabResults[i].items })),
  ].filter((t) => t.products.length);
  const maxDiscount = Math.max(0, ...deals.items.map((p) => discountPercent(p.price, p.regularPrice)));

  return (
    <>
      <HeroCarousel slides={SLIDES} />
      <Reveal><TrustStrip /></Reveal>
      <Reveal><CategorySection categories={categories} /></Reveal>
      <Reveal><ProductRailSection title="Today's Best Deals" href="/deals" products={deals.items} /></Reveal>
      <Reveal><PromoPair vegFrom={vegCheapest.items[0]?.price ?? null} fishFrom={fishCheapest.items[0]?.price ?? null} /></Reveal>

      {tabs.length > 0 && (
        <Reveal as="section" className="container-x pt-14">
          <PopularTabs title="Best Selling Products" tabs={tabs} />
        </Reveal>
      )}

      <Reveal><OfferBanners maxDiscount={maxDiscount} /></Reveal>
      <Reveal><DailyBestSells products={popular.items.slice().reverse()} /></Reveal>
      <Reveal>
      <ProductColumns
        columns={[
          { title: "Top Selling", href: "/shop", products: popular.items.slice(0, 3) },
          { title: "Wallet Savers", href: "/deals?badge=wallet-saver", products: wallet.items },
          { title: "Recently Added", href: "/shop?sort=newest", products: newest.items },
          { title: "Kitchen Essentials", href: "/category/kitchenware", products: kitchen.items },
        ]}
      />
      </Reveal>

      {posts.length > 0 && (
        <section className="container-x pt-14">
          <SectionHeading title="Recipes and Tips" href="/recipes" />
          <div className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <RecipeCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <Reveal><HelpBanner /></Reveal>
    </>
  );
}
