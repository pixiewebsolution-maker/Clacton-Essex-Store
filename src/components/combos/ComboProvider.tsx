"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CartLine } from "@/lib/types";
import { offerFor, priceBasket, type ComboOffer } from "@/lib/combos";
import { useBulkPricing } from "@/store/wholesale";

interface ComboState {
  offers: ComboOffer[];
  /** Used when checkout reports newer offers */
  setOffers: (offers: ComboOffer[]) => void;
}

const ComboContext = createContext<ComboState>({ offers: [], setOffers: () => {} });

/** Gives every page the current combo offers, which the layout loads from WordPress. */
export function ComboProvider({ offers, children }: { offers: ComboOffer[]; children: ReactNode }) {
  const [state, setState] = useState(offers);
  const [loaded, setLoaded] = useState(offers);
  // Newer offers from the server replace any we had
  if (offers !== loaded) {
    setLoaded(offers);
    setState(offers);
  }
  const value = useMemo(() => ({ offers: state, setOffers: setState }), [state]);
  return <ComboContext value={value}>{children}</ComboContext>;
}

export const useComboOffers = () => useContext(ComboContext);

export const useOfferFor = (productId: number) => offerFor(productId, useContext(ComboContext).offers);

/** The basket priced with combo offers and any wholesale discounts. */
export function useBasketPrice(lines: CartLine[]) {
  const { offers } = useContext(ComboContext);
  const pricing = useBulkPricing();
  return useMemo(() => priceBasket(lines, offers, pricing), [lines, offers, pricing]);
}
