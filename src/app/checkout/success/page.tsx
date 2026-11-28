import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { site } from "@/lib/site";
import { ClearCartOnMount } from "./ClearCart";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const sp = await searchParams;
  const order = typeof sp.order === "string" ? sp.order.slice(0, 40) : null;
  const collection = sp.method === "collection";
  const paid = typeof sp.session_id === "string";
  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-card sm:p-12">
      {paid && <ClearCartOnMount />}
      <span className="mx-auto grid size-20 animate-pop place-items-center rounded-full bg-brand-100 text-brand-600">
        <CheckCircle2 className="size-11" />
      </span>
      <h1 className="mt-6 text-3xl font-bold">Thank you, your order is in!</h1>
      {order && (
        <p className="mt-2 text-muted">
          Order reference <b className="text-ink">#{order}</b>
        </p>
      )}
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        {collection
          ? "We'll pack everything and text you as soon as it's ready to collect from the store."
          : "We'll pack your order fresh and deliver it in the slot you chose."}{" "}
        A confirmation email is on its way.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/shop" className="btn-primary">
          Keep shopping
        </Link>
        <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
          <MessageCircle className="size-4" /> Questions? WhatsApp us
        </a>
      </div>
    </div>
  );
}

export default function SuccessPage(props: PageProps<"/checkout/success">) {
  return (
    <section className="container-x pt-14">
      <Suspense fallback={<div className="mx-auto h-96 max-w-xl animate-pulse rounded-2xl bg-white" />}>
        <Confirmation searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}
