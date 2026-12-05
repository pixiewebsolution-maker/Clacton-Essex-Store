"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingBasket, X } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { cartCount, useCart } from "@/store/cart";
import { useBasketPrice } from "@/components/combos/ComboProvider";
import { ComboProgress } from "@/components/combos/ComboProgress";
import { useBulkPricing } from "@/store/wholesale";
import { useMounted } from "@/lib/use-mounted";
import { delivery } from "@/lib/site";
import { cn, formatPrice } from "@/lib/utils";
import { FreeDeliveryMeter } from "./FreeDeliveryMeter";
import { CartLineItem } from "./CartLineItem";

export function CartDrawer() {
  const mounted = useMounted();
  const pricing = useBulkPricing();
  const { lines, isOpen, close } = useCart();
  const pathname = usePathname();
  const basket = useBasketPrice(lines);
  const subtotal = basket.subtotal;
  const count = cartCount(lines);
  const belowMinimum = subtotal < delivery.minimumOrder;

  useEffect(() => close(), [pathname, close]);
  // Clear any "Added to your basket" message so it never covers the basket.
  useEffect(() => {
    if (isOpen) toast.dismiss();
  }, [isOpen]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  if (!mounted) return null;

  return (
    <div className={cn("fixed inset-0 z-[70] overflow-hidden", isOpen ? "visible" : "invisible")} aria-hidden={!isOpen}>
      <div
        onClick={close}
        className={cn("absolute inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0")}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your basket"
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-white shadow-pop transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            Your basket
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-600">{count} {count === 1 ? "item" : "items"}</span>
          </h2>
          <button onClick={close} aria-label="Close basket" className="grid size-10 place-items-center rounded-full bg-surface transition hover:bg-line">
            <X className="size-5" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-24 place-items-center rounded-full bg-brand-50 text-brand-600">
              <ShoppingBasket className="size-10" strokeWidth={1.5} />
            </span>
            <p className="mt-5 text-lg font-bold">Your basket is empty</p>
            <p className="mt-1 text-sm text-muted">Add something you like and it will appear here.</p>
            <Link href="/shop" onClick={close} className="btn-primary mt-6">
              Start shopping <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="px-5 pt-4">
              <FreeDeliveryMeter subtotal={subtotal} />
              <ComboProgress offers={basket.offers} onNavigate={close} className="mt-3" />
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => (
                <CartLineItem key={l.key} line={l} compact onNavigate={close} />
              ))}
            </ul>
            <footer className="border-t border-line bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">Subtotal</span>
                <span className="text-2xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-0.5 text-xs text-muted">
                {basket.saving > 0 && <span className="font-semibold text-brand-700">Includes offer savings of {formatPrice(basket.saving)}. </span>}
                {pricing ? "Your bulk savings are included. " : ""}Delivery is added at checkout.
              </p>
              {belowMinimum && (
                <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-xs font-medium text-sale">
                  Minimum order for delivery is {formatPrice(delivery.minimumOrder)}. Click and collect has no minimum.
                </p>
              )}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link href="/cart" onClick={close} className="btn-outline">
                  View basket
                </Link>
                <Link href="/checkout" onClick={close} className="btn-primary">
                  Checkout <ArrowRight className="size-4" />
                </Link>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
