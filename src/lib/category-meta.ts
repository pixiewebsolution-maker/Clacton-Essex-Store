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
  photo: string;
  /** Soft background tint for tiles and image placeholders */
  tint: string;
  ink: string;
}

// Photos: Unsplash (free licence). Swap for your own shop photography any time.
const META: Record<string, CategoryMeta> = {
  rice: { icon: Wheat, photo: "photo-1586201375761-83865001e31c", tint: "#FFF3D6", ink: "#8A6A1F" },
  "atta-flours": { icon: Wheat, photo: "photo-1633442496018-6872fbfbbcc7", tint: "#F9ECDD", ink: "#8B5E34" },
  breakfast: { icon: Croissant, photo: "photo-1668236543090-82eba5ee5976", tint: "#FFE8D4", ink: "#A2620B" },
  "spices-masalas": { icon: Flame, photo: "photo-1596040033229-a9821ebd058d", tint: "#FFE1DA", ink: "#B2432B" },
  "pulses-dals": { icon: Bean, photo: "photo-1763368392508-3d4bddfdd20a", tint: "#F6EAD3", ink: "#8C6224" },
  "snacks-sweets": { icon: Cookie, photo: "photo-1601050690597-df0568f70950", tint: "#FFF0C7", ink: "#A86A00" },
  pickles: { icon: Citrus, photo: "photo-1757782565345-7b774ae71ab7", tint: "#E6F4D3", ink: "#5E7A12" },
  "oil-ghee": { icon: Droplets, photo: "photo-1666694890460-37ec16b0df47", tint: "#FFF5C9", ink: "#9A7408" },
  pantry: { icon: Package, photo: "photo-1560769680-ba2f3767c785", tint: "#E3ECFF", ink: "#33478F" },
  "fresh-vegetables": { icon: Carrot, photo: "photo-1597362925123-77861d3fbac7", tint: "#DFF4DA", ink: "#3F7A1C" },
  "fish-seafood": { icon: Fish, photo: "photo-1611214774777-3d997a9d0e35", tint: "#D9F0F8", ink: "#1D6A8A" },
  frozen: { icon: Snowflake, photo: "photo-1601599967100-f16100982063", tint: "#E0EBFF", ink: "#2C66A8" },
  kitchenware: { icon: CookingPot, photo: "photo-1604414499020-f9ac575bc5ec", tint: "#EAEDF2", ink: "#4A5468" },
  household: { icon: SprayCan, photo: "photo-1759846866217-e627e4478f82", tint: "#F0E6FB", ink: "#6A4A9A" },
  footwear: { icon: Footprints, photo: "photo-1603487742131-4160ec999306", tint: "#F7E7DD", ink: "#7A4E33" },
};

const FALLBACK: CategoryMeta = {
  icon: ShoppingBasket,
  photo: "photo-1542838132-92c53300491e",
  tint: "#EEF0F8",
  ink: "#1E3399",
};

export const categoryMeta = (slug?: string | null) => (slug && META[slug]) || FALLBACK;
export const categoryPhoto = (slug: string, w = 800, h?: number) => unsplash(categoryMeta(slug).photo, w, h);
