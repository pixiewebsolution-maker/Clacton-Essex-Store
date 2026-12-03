import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import data from "@/data/banners.json";
import { getBanner, type Banner, type HomeBanner } from "./banners";
import { christmasThemeOn } from "./season";
import { ukDate } from "./today";

const lists = data as unknown as { home: string[]; promo?: string[] };

const showing = (b: Banner, today: string) => (!b.from || today >= b.from) && (!b.until || today <= b.until);

/** Christmas banners have "christmas" in their name. They only appear while the Christmas theme is on. */
const isChristmas = (name: string) => name.includes("christmas");

function pick(names: string[], today: string, christmas: boolean): HomeBanner[] {
  return names.flatMap((name) => {
    if (isChristmas(name) && !christmas) return [];
    const b = getBanner(name);
    return b?.href && showing(b, today) ? [{ ...b, href: b.href, name }] : [];
  });
}

/**
 * Home page slides, in order. Seasonal ones only appear between their dates, and Christmas ones only while the
 * Christmas theme is on. The answer is saved for up to an hour, so a banner appears or disappears within an hour
 * of its date starting or ending. Switching the theme in WordPress refreshes it straight away.
 */
export async function getHomeBanners(): Promise<HomeBanner[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return pick(lists.home, ukDate(), await christmasThemeOn());
}

/** The full-width banner between home page sections: the first one in the "promo" list that's showing now. */
export async function getPromoBanner(): Promise<HomeBanner | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return pick(lists.promo ?? ["home-promo"], ukDate(), await christmasThemeOn())[0] ?? null;
}
