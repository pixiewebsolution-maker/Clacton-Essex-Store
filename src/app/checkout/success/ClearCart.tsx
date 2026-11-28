"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";

/** Card payments return here from Stripe, empty the basket once payment is confirmed. */
export function ClearCartOnMount() {
  const clear = useCart((s) => s.clear);
  useEffect(() => clear(), [clear]);
  return null;
}
