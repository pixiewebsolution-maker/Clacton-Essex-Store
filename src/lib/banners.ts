import data from "@/data/banners.json";

/** A finished banner picture: the products, text and button are all part of the image. */
export interface Banner {
  /** The words in the picture, for search engines and people who can't see it */
  alt: string;
  /** 2400px wide, shown on tablets and computers */
  wide: string;
  /** 1080px wide, shown on phones */
  phone: string;
  /** Where a home page banner goes when someone chooses it */
  href?: string;
  /** For seasonal banners: the first and last day it's shown, such as "2026-12-25" */
  from?: string;
  until?: string;
}

export interface HomeBanner extends Banner {
  name: string;
  href: string;
}

const banners: Record<string, Banner | undefined> = data.banners;

/** A page's banner, such as "page-shop", "category-rice" or "brand-ajmi", if it has one. */
export const getBanner = (name?: string) => (name ? banners[name] : undefined);
