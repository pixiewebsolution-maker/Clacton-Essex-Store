"use client";

import Link from "next/link";
import { Layers } from "lucide-react";
import { dealLabel, offerEndDate } from "@/lib/combos";
import { useOfferFor } from "./ComboProvider";

/** On product pages: the combo offer this product is in, with a link to the other products in it. */
export function ComboPanel({ id }: { id: number }) {
  const offer = useOfferFor(id);
  if (!offer) return null;
  return (
    <div className="mt-3 flex gap-3 rounded-xl bg-brand-50 px-3.5 py-3 text-sm text-brand-800">
      <Layers className="mt-0.5 size-5 shrink-0 text-brand-600" />
      <div>
        <p className="font-bold">
          {offer.title}: {dealLabel(offer.deal)}
        </p>
        <p className="mt-0.5">
          Mix and match any products in this offer.
          {offer.ends && ` Ends ${offerEndDate(offer.ends)}.`}
        </p>
        <Link href={`/deals#offer-${offer.slug}`} className="mt-1 inline-block font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900">
          See everything in this offer
        </Link>
      </div>
    </div>
  );
}
