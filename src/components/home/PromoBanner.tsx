import Link from "next/link";
import { getPromoBanner } from "@/lib/home-banners";
import { BannerImage } from "@/components/ui/BannerImage";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Full-width banner between two home page sections. It's one finished picture that links to a page. The
 * "promo" list in banners.json chooses it, so a seasonal one can take over for a while. Only one is shown,
 * so the page stays uncluttered.
 */
export async function PromoBanner() {
  const banner = await getPromoBanner();
  if (!banner) return null;
  return (
    <Reveal className="mt-20 sm:mt-28">
      <Link href={banner.href} className="block focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-brand-500">
        <BannerImage banner={banner} kind="promo" alt={banner.alt} />
      </Link>
    </Reveal>
  );
}
