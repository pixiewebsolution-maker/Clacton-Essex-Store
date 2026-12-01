import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgePoundSterling, ClipboardList, LogIn, MailCheck, MessageCircle, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { getWholesaleSession, type WholesaleSession } from "@/lib/wholesale-server";
import { ListingSkeleton, ProductListing } from "@/components/shop/ProductListing";
import { PageHeader } from "@/components/ui/PageHeader";
import { LogoutButton } from "@/components/wholesale/AccountForms";
import { ApplyForm } from "@/components/wholesale/ApplyForm";

export const metadata: Metadata = {
  title: "Wholesale accounts",
  description: "Apply for a wholesale account to get bulk discounts on selected products for your business.",
  alternates: { canonical: "/wholesale" },
};

const STEPS = [
  { icon: ClipboardList, title: "Apply online", text: "Fill in the short form with your business and contact details." },
  { icon: MailCheck, title: "We review it", text: "We'll email you with our decision. If you're approved, we'll explain how to log in." },
  { icon: BadgePoundSterling, title: "Save on bulk orders", text: "Log in to see your prices. The discount is added when you buy enough of the same product." },
];

function Apply() {
  return (
    <section id="apply" className="mt-10 scroll-mt-28 bg-surface py-16 sm:py-24">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-start lg:gap-12">
        <div className="lg:sticky lg:top-40">
          <h2 className="text-[32px] leading-[1.1] text-balance sm:text-[44px]">Apply for a wholesale account</h2>
          <p className="mt-3 text-lg text-ink/80">For shops, restaurants, caterers and other businesses that buy in bulk.</p>
          <ol className="mt-8 space-y-6">
            {STEPS.map((s) => (
              <li key={s.title} className="flex gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-500">
                  <s.icon className="size-6" />
                </span>
                <span>
                  <span className="block text-lg font-bold">{s.title}</span>
                  <span className="text-ink/75">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-2xl bg-brand-800 p-6 text-white">
            <p className="text-lg font-bold">Already have an account?</p>
            <Link href="/wholesale/login" className="btn mt-4 h-12 bg-white px-7 text-base text-brand-700 hover:bg-brand-100">
              <LogIn className="size-5" /> Log in
            </Link>
          </div>
        </div>
        <div className="relative rounded-2xl bg-white p-5 shadow-card sm:p-9">
          <ApplyForm />
        </div>
      </div>
    </section>
  );
}

function Account({ session, searchParams }: { session: WholesaleSession; searchParams: Awaited<PageProps<"/wholesale">["searchParams"]> }) {
  const { customer, pricing } = session;
  const canSave = pricing.tiers.length > 0 && pricing.productIds.length > 0;
  return (
    <>
      <section className="container-x pt-10">
        <div className="grid gap-6 rounded-2xl bg-brand-800 p-6 text-white sm:p-9 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <h2 className="text-2xl font-bold break-words sm:text-[31px]">{customer.company || customer.name}</h2>
            <p className="mt-2 text-white/85">
              {canSave
                ? "Your discount is added in the basket when you buy enough of the same product. It isn't added to products already on sale."
                : "There are no bulk discounts at the moment. Contact us if you need a price."}
            </p>
            <LogoutButton className="btn mt-5 h-11 border border-white/60 px-5 text-white hover:bg-white hover:text-ink" />
          </div>
          {canSave && (
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
              {pricing.tiers.map((t) => (
                <li key={t.min} className="rounded-xl border border-white/30 px-2 py-5 text-center">
                  <span className="block text-sm font-semibold text-white/85">{t.min} or more</span>
                  <span className="mt-1 block text-xl font-bold text-white sm:text-3xl">Save {t.off}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      {canSave && (
        <section className="container-x pt-12">
          <h2 className="mb-6 text-2xl font-bold sm:text-[31px]">Products with bulk discounts</h2>
          <ProductListing path="/wholesale" searchParams={searchParams} base={{ ids: pricing.productIds }} />
        </section>
      )}
    </>
  );
}

/** Approved customers see their prices. Everyone else sees the application form. */
async function Content({ searchParams }: { searchParams: PageProps<"/wholesale">["searchParams"] }) {
  const [session, params] = await Promise.all([getWholesaleSession(), searchParams]);
  return session ? <Account session={session} searchParams={params} /> : <Apply />;
}

export default function WholesalePage(props: PageProps<"/wholesale">) {
  const text = encodeURIComponent("Hello, I have a question about wholesale orders.");
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Wholesale" }]}
        title="Wholesale accounts"
        description="Bulk discounts on selected products for approved business customers."
        banner="page-wholesale"
      />

      <Suspense
        fallback={
          <div className="container-x pt-10">
            <ListingSkeleton />
          </div>
        }
      >
        <Content searchParams={props.searchParams} />
      </Suspense>

      <section className="container-x pt-20">
        <div className="flex flex-col gap-6 rounded-2xl bg-surface p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Have a question about wholesale?</h2>
            <p className="mt-2 max-w-xl text-ink/75">Ask us about your application, your account or a larger order.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`https://wa.me/${site.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <MessageCircle className="size-4" /> Message us
            </a>
            <a href={site.phoneHref} className="btn-outline">
              <Phone className="size-4" /> Call {site.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
