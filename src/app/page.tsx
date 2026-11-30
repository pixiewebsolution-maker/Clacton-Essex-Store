import { getBrands, getCategories, getPosts, getProducts } from "@/lib/catalog";
import { HeroCarousel, type Slide } from "@/components/home/HeroCarousel";
import { PopularTabs, type Tab } from "@/components/home/PopularTabs";
import { RecipeCard } from "@/components/home/RecipeCard";
import {
  BrandSection,
  CategorySection,
  CategoryStrip,
  FishSection,
  HelpBanner,
  ProductRailSection,
  TrustTiles,
  WholesaleSection,
} from "@/components/home/Sections";
import { FootwearShowcase, KitchenShowcase } from "@/components/home/Showcases";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

const SLIDES: Slide[] = [
  {
    title: "Everything for your Kerala kitchen",
    text: "Mixer grinders, puttu makers, idli cookers and more for the dishes you love.",
    primary: { label: "Shop kitchen", href: "/category/kitchenware" },
    secondary: { label: "See kitchen brands", href: "/brands#kitchen" },
    photo: "/categories/kitchen-hero.webp",
    light: true,
    packs: [
      { src: "/categories/cutout-puttu-kudam.webp", alt: "Sreeram stainless steel puttu kudam", width: 347, height: 809, shown: 165 },
      { src: "/products/preethi-popular.webp", alt: "Preethi Popular mixer grinder", width: 900, height: 882, shown: 330 },
      { src: "/categories/cutout-idli-cooker.webp", alt: "Sreeram Janapriya idli cooker", width: 923, height: 530, shown: 300 },
    ],
  },
  {
    title: "Comfortable footwear for every day",
    text: "Find sandals and slip-ons for women and men, in a choice of styles and sizes.",
    primary: { label: "Shop women's", href: "/category/footwear?for=women" },
    secondary: { label: "Shop men's", href: "/category/footwear?for=men" },
    photo: "/categories/footwear-hero.webp",
    light: true,
    packs: [
      { src: "/categories/cutout-nexo-6132-beige.webp", alt: "Nexo 6132 beige wedge sandal", width: 814, height: 900, shown: 215 },
      { src: "/categories/cutout-nexo-4007-black.webp", alt: "Nexo Gen 4007 black buckle sandal", width: 731, height: 880, shown: 255 },
      { src: "/categories/cutout-stylo-2006-red.webp", alt: "Stylo 2006 red sandal", width: 877, height: 677, shown: 310 },
    ],
  },
  {
    title: "Kerala favourites for your kitchen",
    text: "Shop matta rice, basmati and everyday essentials from brands you know.",
    primary: { label: "Shop rice", href: "/category/rice" },
    secondary: { label: "Shop by brand", href: "/brands" },
    photo: "photo-1536304993881-ff6e9eefa2a6",
    packs: [
      { src: "/products/periyar-long.webp", alt: "Periyar long grain Palakkadan vadi matta rice", width: 243, height: 467, shown: 185 },
      { src: "/products/tilda-pure.webp", alt: "Tilda basmati rice", width: 539, height: 900, shown: 225 },
      { src: "/products/periyar-unda.webp", alt: "Periyar Palakkadan unda matta rice", width: 243, height: 469, shown: 180 },
    ],
  },
  {
    title: "Make a proper Kerala breakfast",
    text: "Puttu, appam and idiyappam flours, with payasam mixes for something sweet.",
    primary: { label: "Shop breakfast", href: "/category/breakfast" },
    secondary: { label: "See Brahmins products", href: "/brands/brahmins" },
    photo: "photo-1787024231387-edccb8c44700",
    packs: [
      { src: "/products/brahmins-puttu.webp", alt: "Brahmins white puttu powder", width: 619, height: 900, shown: 210 },
      { src: "/products/brahmins-appam.webp", alt: "Brahmins appam and idiyappam powder", width: 659, height: 900, shown: 235 },
      { src: "/products/brahmins-palada.webp", alt: "Brahmins palada payasam mix", width: 550, height: 900, shown: 170 },
    ],
  },
  {
    title: "Fish and seafood for your favourite dishes",
    text: "Choose from chilled sardines and tuna, or frozen mackerel and jumbo prawns.",
    primary: { label: "Shop fish and seafood", href: "/category/fish-seafood" },
    photo: "photo-1615141982883-c7ad0e69fd62",
  },
];

const TABS = [
  { slug: "rice", label: "Rice" },
  { slug: "breakfast", label: "Breakfast" },
  { slug: "spices-masalas", label: "Spices" },
  { slug: "snacks-sweets", label: "Snacks" },
];

export default async function HomePage() {
  const [categories, brands, offers, popular, wholesale, fish, kitchen, footwear, women, men, cheapestShoe, posts, ...tabResults] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({ deals: true, inStock: true, sort: "discount", perPage: 10 }),
    getProducts({ inStock: true, sort: "popular", perPage: 10 }),
    getProducts({ wholesale: true, inStock: true, perPage: 10 }),
    getProducts({ category: "fish-seafood", inStock: true, perPage: 4 }),
    getProducts({ category: "kitchenware", inStock: true, perPage: 6 }),
    getProducts({ category: "footwear", inStock: true, perPage: 10 }),
    getProducts({ category: "footwear", department: "women", inStock: true, perPage: 10 }),
    getProducts({ category: "footwear", department: "men", inStock: true, perPage: 10 }),
    getProducts({ category: "footwear", inStock: true, sort: "price-asc", perPage: 1 }),
    getPosts(3),
    ...TABS.map((t) => getProducts({ category: t.slug, inStock: true, perPage: 10 })),
  ]);

  const tabs: Tab[] = [
    { slug: "all", label: "All", href: "/shop", products: popular.items },
    ...TABS.map((t, i) => ({ ...t, href: `/category/${t.slug}`, products: tabResults[i].items })),
  ].filter((t) => t.products.length);

  return (
    <>
      <CategoryStrip categories={categories} />
      <HeroCarousel slides={SLIDES} />
      <CategorySection categories={categories} />
      <KitchenShowcase products={kitchen.items} />
      <FootwearShowcase all={footwear.items} women={women.items} men={men.items} from={cheapestShoe.items[0]?.price ?? null} />
      <BrandSection brands={brands} />
      <ProductRailSection title="Current offers" href="/deals" linkLabel="See all offers" products={offers.items} />
      <WholesaleSection products={wholesale.items} />

      {tabs.length > 0 && (
        <section className="container-x pt-14">
          <PopularTabs title="Popular products" tabs={tabs} />
        </section>
      )}

      <FishSection products={fish.items} />
      <Reveal><TrustTiles /></Reveal>

      {posts.length > 0 && (
        <section className="container-x pt-14">
          <SectionHeading title="Recipes" href="/recipes" linkLabel="See all recipes" />
          <div className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <RecipeCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <HelpBanner />
    </>
  );
}
