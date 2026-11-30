import { Store, Truck } from "lucide-react";
import { delivery, site } from "@/lib/site";

export function AnnouncementBar() {
  return (
    <div className="bg-brand-900 text-[14.5px] font-semibold text-white">
      <div className="container-x flex h-9 items-center justify-center gap-5">
        <span className="flex items-center gap-2">
          <Truck className="size-4" />
          Free local delivery on orders over £{delivery.freeThreshold}
        </span>
        <span className="hidden h-4 w-px bg-white/40 sm:block" />
        <span className="hidden items-center gap-2 sm:flex">
          <Store className="size-4" />
          Free click and collect from our {site.address.city} shop
        </span>
      </div>
    </div>
  );
}
