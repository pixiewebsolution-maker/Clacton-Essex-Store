"use client";

import Link from "next/link";
import { ArrowRight, Lock, ShoppingBasket, Store, Truck } from "lucide-react";
import { cartCount, useCart } from "@/store/cart";
import { useBasketPrice } from "@/components/combos/ComboProvider";
import { ComboProgress } from "@/components/combos/ComboProgress";
import { useMounted } from "@/lib/use-mounted";
import { delivery } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { FreeDeliveryMeter } from "@/components/cart/FreeDeliveryMeter";

export function CartView() {
  const mounted = useMounted();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const basket = useBasketPrice(lines);

  if (!mounted) return <div className="mt-8 h-80 animate-pulse rounded-2xl bg-white shadow-card" />;

  if (!lines.length) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl bg-white px-6 py-20 text-center shadow-card">
        <span className="grid size-24 place-items-center rounded-full bg-brand-50 text-brand-600">
          <ShoppingBasket className="size-10" strokeWidth={1.5} />
        </span>
        <p className="mt-5 text-xl font-bold">Your basket is empty</p>
        <p className="mt-1 text-muted">Add something you like and it will appear here.</p>
        <Link href="/shop" className="btn-primary mt-6">
          Start shopping <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  const subtotal = basket.subtotal;
  const shipping = subtotal >= delivery.freeThreshold ? 0 : delivery.fee;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="rounded-2xl bg-white p-5 shadow-card sm:p-7">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <p className="font-semibold">{cartCount(lines)} {cartCount(lines) === 1 ? "item" : "items"}</p>
          <button onClick={clear} className="text-sm font-semibold text-muted hover:text-sale">
            Clear basket
          </button>
        </div>
        <ul className="divide-y divide-line">
          {lines.map((l) => (
            <CartLineItem key={l.key} line={l} />
          ))}
        </ul>
      </div>

      <aside className="lg:sticky lg:top-40 lg:self-start">
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h2 className="text-lg font-bold">Order summary</h2>
          <FreeDeliveryMeter subtotal={subtotal} className="mt-4" />
          <ComboProgress offers={basket.offers} className="mt-4" />
          <dl className="mt-5 space-y-2.5 text-[17px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="font-semibold tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            {basket.saving > 0 && (
              <p className="-mt-1.5 text-sm font-semibold text-brand-700">Includes offer savings of {formatPrice(basket.saving)}</p>
            )}
            <div className="flex justify-between">
              <dt className="flex items-center gap-1.5 text-muted">
                <Truck className="size-4" /> Delivery
              </dt>
              <dd className="font-semibold">{shipping ? formatPrice(shipping) : <span className="text-brand-600">Free</span>}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="flex items-center gap-1.5 text-muted">
                <Store className="size-4" /> Click and collect
              </dt>
              <dd className="font-semibold text-brand-600">Free</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-lg">
              <dt className="font-bold">Estimated total</dt>
              <dd className="font-bold tabular-nums">{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn-primary mt-6 h-14 w-full text-base">
            <Lock className="size-4" /> Secure checkout
          </Link>
          <Link href="/shop" className="mt-3 block text-center text-sm font-semibold text-brand-600 hover:underline">
            Continue shopping
          </Link>
        </div>
      </aside>
    </div>
  );
}
