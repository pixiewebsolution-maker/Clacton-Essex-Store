import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import christmas from "@/data/christmas.json";

/** The WordPress site with the storefront bridge plugin (wordpress/headless-revalidate.php). */
const CMS_URL = (process.env.WOOCOMMERCE_URL || process.env.WORDPRESS_URL)?.replace(/\/$/, "");

/**
 * Whether the Christmas theme is switched on.
 *
 * - With WordPress connected, staff switch it on or off in wp-admin under Settings > Storefront. Saving tells the
 *   storefront to refresh, so the change shows within seconds.
 * - Without WordPress (demo mode), `"theme"` in src/data/christmas.json decides.
 *
 * If WordPress can't be reached, or the bridge plugin isn't installed, the normal theme is used.
 */
export async function christmasThemeOn(): Promise<boolean> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  if (!CMS_URL) return christmas.theme === true;
  try {
    const res = await fetch(`${CMS_URL}/wp-json/clacton/v1/storefront`, { headers: { Accept: "application/json" } });
    if (!res.ok) return false;
    const body = (await res.json()) as { christmas?: unknown };
    return body.christmas === true;
  } catch {
    return false;
  }
}
