"use client";

import { useEffect } from "react";
import { useWholesale } from "@/store/wholesale";

/** Loads a logged-in wholesale customer's prices, and checks again when they come back to the tab. */
export function WholesaleLoader() {
  const refresh = useWholesale((s) => s.refresh);
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [refresh]);
  return null;
}
