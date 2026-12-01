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
  description: `${site.legalName} sells Kerala and South Indian groceries, kitchen appliances and footwear in ${site.address.city}.`,
};

const values = [
  { icon: Wheat, title: "Kerala groceries", text: "Matta rice, breakfast flours, spices, pickles, snacks and more." },
  { icon: CookingPot, title: "Kitchen and appliances", text: "Mixer grinders, puttu makers, cookers and cookware." },
  { icon: Footprints, title: "Everyday footwear", text: "Cushioned sandals in a choice of styles and sizes." },
  { icon: MapPin, title: "Based in Clacton", text: `Find us at ${site.address.line1}, ${site.address.city}, or order online.` },
];

export default function AboutPage() {
  const picture = getPicture("feature-about");
  return (
    <>
      <PageHeader crumbs={[{ label: "About" }]} title="Kerala groceries and more in Clacton" banner="page-about" />
      <section className="container-x pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-[36px] leading-[1.05] text-balance sm:text-[48px]">Your local Kerala and South Indian store</h2>
            <p className="mt-6 text-[20px] leading-relaxed text-muted">
              {site.legalName} sells Kerala and South Indian groceries, kitchen appliances, cookware and footwear. Our range includes
              matta rice, breakfast flours, spices, pickles, snacks and fish.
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
                <Image src={picture} alt="Periyar rice, a Preethi mixer grinder and Brahmins appam powder" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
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
