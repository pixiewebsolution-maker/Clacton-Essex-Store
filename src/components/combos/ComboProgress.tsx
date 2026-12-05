"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import type { OfferProgress } from "@/lib/combos";
import { dealLabel } from "@/lib/combos";
import { cn, formatPrice } from "@/lib/utils";

/** In the basket: each combo offer with items in it, what it's saving and what to add for the next saving. */
export function ComboProgress({ offers, onNavigate, className }: { offers: OfferProgress[]; onNavigate?: () => void; className?: string }) {
  if (!offers.length) return null;
  return (
    <ul className={cn("space-y-2", className)}>
      {offers.map(({ offer, saving, nudge }) => (
        <li key={offer.id} className="flex gap-2.5 rounded-xl bg-brand-50 px-3 py-2.5 text-[13px] leading-snug">
          <Layers className="mt-0.5 size-4 shrink-0 text-brand-600" />
          <div className="min-w-0 flex-1">
            <p className="font-bold text-ink">
              {offer.title}: <span className="font-semibold">{dealLabel(offer.deal)}</span>
            </p>
            {saving > 0 && <p className="font-semibold text-brand-700">{`You're saving ${formatPrice(saving)}`}</p>}
            {nudge && (
              <p className="text-muted">
                {nudge}.{" "}
                <Link href={`/deals#offer-${offer.slug}`} onClick={onNavigate} className="font-semibold text-brand-700 underline underline-offset-2">
                  Shop the offer
                </Link>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
