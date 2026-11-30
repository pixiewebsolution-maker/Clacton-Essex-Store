import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CookingPot, Footprints, MapPin, Wheat } from "lucide-react";
import { site } from "@/lib/site";
import { unsplash } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "About us",
  description: `${site.legalName} sells Kerala and South Indian groceries, kitchen appliances and footwear in ${site.address.city}.`,
};

const values = [
  { icon: Wheat, title: "Kerala groceries", text: "Matta rice, breakfast flours, spices, pickles, snacks and more." },
  { icon: CookingPot, title: "Kitchen and appliances", text: "Mixer grinders, puttu makers, cookers and cookware." },
  { icon: Footprints, title: "Everyday footwear", text: "Cushioned sandals in a choice of styles and sizes." },
  { icon: MapPin, title: "Based in Clacton", text: `Find us at ${site.address.line1}, ${site.address.city}, or order online.` },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x pt-8">
        <Breadcrumbs items={[{ label: "About" }]} />
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="text-[38px] leading-[1.08] font-bold sm:text-[52px]">Kerala groceries and more, here in Clacton</h1>
            <p className="mt-6 text-[18.5px] leading-relaxed text-muted">
              {site.legalName} sells Kerala and South Indian groceries, kitchen appliances, cookware and footwear. Our range includes
              matta rice, breakfast flours, spices, pickles, snacks and fish.
            </p>
            <p className="mt-4 text-[18.5px] leading-relaxed text-muted">
              Order online for local delivery or free click and collect. If you can&apos;t find a product, send us a message and
              we&apos;ll let you know whether we can supply it.
            </p>
            <Link href="/shop" className="btn-primary mt-8">
              Start shopping
            </Link>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-pop">
              <Image src={unsplash("photo-1758745464235-ccb8c1253074", 900, 1125)} alt="Colourful spices and dry goods" fill priority sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-8 -left-4 rounded-2xl bg-white p-4 shadow-pop sm:-left-10">
              <Image src="/brand/logo.png" alt={site.legalName} width={150} height={176} className="h-36 w-auto" />
            </div>
          </div>
        </div>
      </section>
      <section className="container-x pt-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl bg-white p-6 shadow-card">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <v.icon className="size-6" />
              </span>
              <p className="mt-5 text-lg font-bold">{v.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
