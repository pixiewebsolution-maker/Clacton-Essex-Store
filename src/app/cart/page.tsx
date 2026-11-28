import type { Metadata } from "next";
import { CartView } from "./CartView";
import { Breadcrumbs } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Your basket", robots: { index: false } };

export default function CartPage() {
  return (
    <section className="container-x pt-8">
      <Breadcrumbs items={[{ label: "Basket" }]} />
      <h1 className="mt-4 text-[34px] font-bold sm:text-[44px]">Your basket</h1>
      <CartView />
    </section>
  );
}
