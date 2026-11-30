import {
  Bean,
  CookingPot,
  Cookie,
  Croissant,
  Droplets,
  Fish,
  Flame,
  Footprints,
  Carrot,
  Package,
  ShoppingBasket,
  Snowflake,
  SprayCan,
  Wheat,
  Citrus,
  type LucideIcon,
} from "lucide-react";
import { unsplash } from "./utils";

interface CategoryMeta {
  icon: LucideIcon;
  /** Unsplash photo id, or a path in /public */
  photo: string;
  /** Optional wide version for page banners */
  wide?: string;
  /** Background colour of a pale banner, which uses dark text */
  banner?: string;
  /** Soft background tint for tiles and image placeholders */
  tint: string;
  ink: string;
}

// Tiles show the shop's own products together. Wide banners use Unsplash photos, except kitchen and footwear. See IMAGE-SOURCES.md.
const META: Record<string, CategoryMeta> = {
  rice: { icon: Wheat, photo: "/categories/rice.webp", wide: "photo-1536304993881-ff6e9eefa2a6", tint: "#FFF3D6", ink: "#8A6A1F" },
  "atta-flours": { icon: Wheat, photo: "/categories/atta-flours.webp", wide: "photo-1633442496018-6872fbfbbcc7", tint: "#F9ECDD", ink: "#8B5E34" },
  breakfast: { icon: Croissant, photo: "/categories/breakfast.webp", wide: "photo-1787024231387-edccb8c44700", tint: "#FFE8D4", ink: "#A2620B" },
  "spices-masalas": { icon: Flame, photo: "/categories/spices-masalas.webp", wide: "photo-1682490301133-db17d61a5324", tint: "#FFE1DA", ink: "#B2432B" },
  "pulses-dals": { icon: Bean, photo: "/categories/pulses-dals.webp", wide: "photo-1612257416648-ee7a6c533b4f", tint: "#F6EAD3", ink: "#8C6224" },
  "snacks-sweets": { icon: Cookie, photo: "/categories/snacks-sweets.webp", wide: "photo-1762884601729-0eeeafbdfb8a", tint: "#FFF0C7", ink: "#A86A00" },
  pickles: { icon: Citrus, photo: "/categories/pickles.webp", wide: "photo-1589135233689-d56032e9680a", tint: "#E6F4D3", ink: "#5E7A12" },
  "oil-ghee": { icon: Droplets, photo: "/categories/oil-ghee.webp", wide: "photo-1666694890460-37ec16b0df47", tint: "#FFF5C9", ink: "#9A7408" },
  pantry: { icon: Package, photo: "/categories/pantry.webp", wide: "photo-1560769680-ba2f3767c785", tint: "#E3ECFF", ink: "#33478F" },
  "fresh-vegetables": { icon: Carrot, photo: "photo-1597362925123-77861d3fbac7", tint: "#DFF4DA", ink: "#3F7A1C" },
  "fish-seafood": { icon: Fish, photo: "/categories/fish-seafood.webp", wide: "photo-1615141982883-c7ad0e69fd62", tint: "#D9F0F8", ink: "#1D6A8A" },
  frozen: { icon: Snowflake, photo: "photo-1754394483922-4d3a10cc6187", tint: "#E0EBFF", ink: "#2C66A8" },
  kitchenware: { icon: CookingPot, photo: "/categories/kitchenware.webp", wide: "/categories/kitchen-banner.webp", banner: "#f6c733", tint: "#EAEDF2", ink: "#4A5468" },
  household: { icon: SprayCan, photo: "photo-1759846866217-e627e4478f82", tint: "#F0E6FB", ink: "#6A4A9A" },
  footwear: { icon: Footprints, photo: "/categories/footwear-styles.webp", wide: "/categories/footwear-top.webp", banner: "#f3d7b5", tint: "#F7E7DD", ink: "#7A4E33" },
};

const FALLBACK: CategoryMeta = {
  icon: ShoppingBasket,
  photo: "photo-1758745464235-ccb8c1253074",
  tint: "#EEF0F8",
  ink: "#1E3399",
};

export const categoryMeta = (slug?: string | null) => (slug && META[slug]) || FALLBACK;
const photoUrl = (photo: string, w: number, h?: number) => (photo.startsWith("/") ? photo : unsplash(photo, w, h));

/** Square or portrait photo for tiles and menus. */
export const categoryPhoto = (slug: string, w = 800, h?: number) => photoUrl(categoryMeta(slug).photo, w, h);

/** Wide photo for page banners. */
export const categoryBanner = (slug: string) => {
  const meta = categoryMeta(slug);
  return photoUrl(meta.wide ?? meta.photo, 2000, 700);
};

/** The shop's main sellers, shown first on the home page, in the category strip and in the footer. */
export const MAIN_CATEGORIES = ["kitchenware", "footwear"];

export const mainFirst = <T extends { slug: string }>(list: T[]) => {
  const rank = (c: T) => (MAIN_CATEGORIES.indexOf(c.slug) + 1 || MAIN_CATEGORIES.length + 1);
  return [...list].sort((a, b) => rank(a) - rank(b));
};
