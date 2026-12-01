import type { Metadata } from "next";
import { Suspense } from "react";
import { Lock } from "lucide-react";
import { stripeEnabled } from "@/lib/stripe";
import { wooOrdersEnabled } from "@/lib/woocommerce";
import { CheckoutForm } from "./CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section className="container-x pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[34px] font-bold sm:text-[44px]">Checkout</h1>
        <p className="flex items-center gap-2 text-sm font-medium text-muted">
          <Lock className="size-4 text-brand-600" /> Secure, encrypted checkout
        </p>
      </div>
      {!wooOrdersEnabled && (
        <p className="mt-4 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-sale">
          <b>Demo mode:</b> WordPress isn&apos;t connected yet, so orders are not saved and nobody is charged.
        </p>
      )}
      <Suspense>
        <CheckoutForm cardEnabled={stripeEnabled || !wooOrdersEnabled} />
      </Suspense>
    </section>
  );
}
