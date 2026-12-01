import { Phone, Store, Truck } from "lucide-react";
import { delivery, site } from "@/lib/site";

export function AnnouncementBar() {
  return (
    <div className="bg-brand-700 text-[14px] font-medium text-white">
      <div className="container-x flex h-10 items-center justify-center gap-6 lg:justify-between">
        <span className="flex items-center gap-2">
          <Truck className="size-4" />
          Free local delivery on orders over £{delivery.freeThreshold}
        </span>
        <span className="hidden items-center gap-2 md:flex">
          <Store className="size-4" />
          Free click and collect from our {site.address.city} shop
        </span>
        <a href={site.phoneHref} className="hidden items-center gap-2 hover:underline lg:flex">
          <Phone className="size-4" />
          {site.phone}
        </a>
      </div>
    </div>
  );
}
