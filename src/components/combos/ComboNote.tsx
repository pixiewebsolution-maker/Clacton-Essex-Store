"use client";

import type { ReactNode } from "react";
import { dealShortLabel } from "@/lib/combos";
import { useOfferFor } from "./ComboProvider";

/** On product cards: the combo offer a product is in, such as "Any 3 for £2.50". Otherwise the usual note. */
export function ComboNote({ id, children }: { id: number; children: ReactNode }) {
  const offer = useOfferFor(id);
  if (!offer) return <>{children}</>;
  return <span className="inline-block rounded-md bg-brand-50 px-1.5 py-0.5 text-brand-700">{dealShortLabel(offer.deal)}</span>;
}
