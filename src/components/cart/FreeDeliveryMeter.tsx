import { PartyPopper, Truck } from "lucide-react";
import { delivery } from "@/lib/site";
import { cn, formatPrice } from "@/lib/utils";

export function FreeDeliveryMeter({ subtotal, className }: { subtotal: number; className?: string }) {
  const remaining = Math.max(0, delivery.freeThreshold - subtotal);
  const pct = Math.min(100, (subtotal / delivery.freeThreshold) * 100);
  const done = remaining === 0;
  return (
    <div className={cn("rounded-xl bg-brand-50 p-3.5", className)}>
      <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
        {done ? <PartyPopper className="size-4 text-brand-600" /> : <Truck className="size-4 text-brand-600" />}
        {done ? (
          <>You&apos;ve unlocked <span className="text-brand-700">free local delivery</span></>
        ) : (
          <>
            Add <span className="text-brand-600">{formatPrice(remaining)}</span> more for free delivery
          </>
        )}
      </p>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white">
        <div
          className={cn("h-full rounded-full transition-[width] duration-700 ease-out", "bg-brand-500")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
