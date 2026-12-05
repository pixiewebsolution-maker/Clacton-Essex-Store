import Link from "next/link";
import { Phone, Store, Truck } from "lucide-react";
import { delivery, SEASON_CAPTION, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ChristmasTree } from "@/components/season/ChristmasDecor";

export function AnnouncementBar({ christmas = false }: { christmas?: boolean }) {
  return (
    <div className={cn("text-[14px] font-medium text-white", christmas ? "xmas-bar" : "bg-brand-700")}>
      <div className="container-x flex h-10 items-center justify-center gap-6 lg:justify-between">
        <span className="flex items-center gap-2">
          <Truck className="size-4" />
          Free local delivery on orders over £{delivery.freeThreshold}
        </span>
        {christmas ? (
          <Link href="/christmas" className="hidden items-center gap-2 font-semibold whitespace-nowrap hover:underline md:flex">
            <ChristmasTree className="h-5 w-4 shrink-0" />
            {/* The full message needs a wide screen. Narrower screens get the short version. */}
            <span className="hidden xl:inline">{SEASON_CAPTION}</span>
            <span className="xl:hidden">Enjoy your Christmas and New Year shopping</span>
          </Link>
        ) : (
          <span className="hidden items-center gap-2 md:flex">
            <Store className="size-4" />
            Free click and collect from our {site.address.city} shop
          </span>
        )}
        <a href={site.phoneHref} className="hidden items-center gap-2 hover:underline lg:flex">
          <Phone className="size-4" />
          {site.phone}
        </a>
      </div>
    </div>
  );
}
