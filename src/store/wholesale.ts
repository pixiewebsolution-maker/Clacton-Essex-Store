"use client";

import { create } from "zustand";
import type { BulkPricing } from "@/lib/wholesale";

interface WholesaleState {
  account: { name: string; company: string } | null;
  pricing: BulkPricing | null;
  /** Asks the server for this customer's bulk prices. Anything but a clear yes means normal prices. */
  refresh: () => Promise<void>;
}

const signedOut = { account: null, pricing: null };
let latest = 0;

/** Kept in memory only, so discount rates are never saved on the customer's device. */
export const useWholesale = create<WholesaleState>()((set) => ({
  ...signedOut,
  refresh: async () => {
    const request = ++latest;
    // This cookie only tells us whether it's worth asking. The server makes the decision.
    if (!/(?:^|;\s*)ces_wholesale_on=1(?:;|$)/.test(document.cookie)) return set(signedOut);
    try {
      const res = await fetch("/api/wholesale/me", { cache: "no-store" });
      const json = res.ok ? await res.json() : null;
      if (request === latest) set(json?.account ? { account: json.account, pricing: json.pricing } : signedOut);
    } catch {
      if (request === latest) set(signedOut);
    }
  },
}));

export const useBulkPricing = () => useWholesale((s) => s.pricing);
