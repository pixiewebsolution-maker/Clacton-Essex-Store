import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CookingPot, Footprints, MapPin, Wheat } from "lucide-react";
import { site } from "@/lib/site";
import { getPicture } from "@/lib/pictures";
import { Reveal } from "@/components/ui/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "About us",
  description: `${site.legalName} is an Asian grocery, kitchenware and footwear shop in ${site.address.city}.`,
};

const values = [
  { icon: Wheat, title: "Asian groceries", text: "Store-cupboard staples, snacks and sweets to stock the kitchen." },
  { icon: CookingPot, title: "Cookware and appliances", text: "Pots, pans and appliances for everyday cooking." },
  { icon: Footprints, title: "Everyday footwear", text: "Comfortable styles in a choice of colours and sizes." },
  { icon: MapPin, title: "Based in Clacton", text: `Find us at ${site.address.line1}, ${site.address.city}, or order online.` },
];

export default function AboutPage() {
  const picture = getPicture("feature-about");
  return (
    <>
      <PageHeader crumbs={[{ label: "About" }]} title="About our shop" banner="page-about" />
      <section className="container-x pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-[36px] leading-[1.05] text-balance sm:text-[48px]">Your local Asian store in Clacton</h2>
            <p className="mt-6 text-[20px] leading-relaxed text-muted">
              {site.legalName} brings together Asian groceries, cookware, kitchen appliances and footwear under one roof. From
              everyday staples to treats for the weekend, there&apos;s something for every kitchen.
            </p>
            <p className="mt-4 text-[20px] leading-relaxed text-muted">
              Order online for local delivery or free click and collect. If you can&apos;t find a product, send us a message and
              we&apos;ll let you know whether we can supply it.
            </p>
            <Link href="/shop" className="btn-primary mt-8">
              Start shopping
            </Link>
          </div>
          <div className="relative">
            {picture && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-card">
                <Image src={picture} alt="A selection of groceries and kitchen appliances from the shop" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="container-x pt-20">
        <Reveal stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border border-line bg-white p-7 shadow-card">
              <v.icon className="size-8 text-brand-500" strokeWidth={1.75} />
              <p className="mt-5 text-lg font-bold">{v.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.text}</p>
            </div>
          ))}
        </Reveal>
      </section>
    </>
  );
}
