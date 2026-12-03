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
  Sandwich,
  ShoppingBasket,
  Snowflake,
  SprayCan,
  Wheat,
  Citrus,
  type LucideIcon,
} from "lucide-react";
import { getPicture } from "./pictures";
import { unsplash } from "./utils";

interface CategoryMeta {
  icon: LucideIcon;
  /** Unsplash photo id, for categories without their own picture */
  photo?: string;
}

// Category pictures are in src/data/pictures.json and page banners are in src/data/banners.json. See IMAGE-SOURCES.md.
const META: Record<string, CategoryMeta> = {
  rice: { icon: Wheat },
  "atta-flours": { icon: Wheat },
  "daily-fresh": { icon: Sandwich },
  breakfast: { icon: Croissant },
  "spices-masalas": { icon: Flame },
  "pulses-dals": { icon: Bean },
  "snacks-sweets": { icon: Cookie },
  pickles: { icon: Citrus },
  "oil-ghee": { icon: Droplets },
  pantry: { icon: Package },
  "fresh-vegetables": { icon: Carrot, photo: "photo-1597362925123-77861d3fbac7" },
  "fish-meat": { icon: Fish },
  frozen: { icon: Snowflake, photo: "photo-1754394483922-4d3a10cc6187" },
  kitchenware: { icon: CookingPot },
  household: { icon: SprayCan, photo: "photo-1759846866217-e627e4478f82" },
  footwear: { icon: Footprints },
};

const FALLBACK: CategoryMeta = { icon: ShoppingBasket };
const FALLBACK_PHOTO = "photo-1758745464235-ccb8c1253074";

export const categoryMeta = (slug?: string | null) => (slug && META[slug]) || FALLBACK;

/** Picture for category cards and menus. */
export const categoryPhoto = (slug: string, w = 800, h?: number) => getPicture(`tile-${slug}`) ?? unsplash(categoryMeta(slug).photo ?? FALLBACK_PHOTO, w, h);

/** The shop's main sellers, shown first on the home page, in the category strip and in the footer. */
export const MAIN_CATEGORIES = ["kitchenware", "footwear"];

export const mainFirst = <T extends { slug: string }>(list: T[]) => {
  const rank = (c: T) => (MAIN_CATEGORIES.indexOf(c.slug) + 1 || MAIN_CATEGORIES.length + 1);
  return [...list].sort((a, b) => rank(a) - rank(b));
};
