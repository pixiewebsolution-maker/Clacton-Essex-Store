"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** True only after hydration, use to render values that come from localStorage (cart, wishlist). */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
