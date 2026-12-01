import Link from "next/link";
import { getBanner } from "@/lib/banners";
import { BannerImage } from "@/components/ui/BannerImage";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Full-width banner between two home page sections. It's one finished picture that links to a page, and it
 * isn't shown if "home-promo" is removed from banners.json. One is enough, so the page stays uncluttered.
 */
export function PromoBanner() {
  const banner = getBanner("home-promo");
  if (!banner?.href) return null;
  return (
    <Reveal className="mt-20 sm:mt-28">
      <Link href={banner.href} className="block focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-brand-500">
        <BannerImage banner={banner} kind="promo" alt={banner.alt} />
      </Link>
    </Reveal>
  );
}
