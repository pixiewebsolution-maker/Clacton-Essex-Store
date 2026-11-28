import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeartHandshake, Leaf, MapPin, Wallet } from "lucide-react";
import { site } from "@/lib/site";
import { unsplash } from "@/lib/utils";
import { Breadcrumbs } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "About us",
  description: `${site.legalName}: your friend & partner for Kerala and South Indian groceries in Clacton-on-Sea since ${site.established}.`,
};

const values = [
  { icon: HeartHandshake, title: "Friend & partner", text: "We're the shop you can ring, message or pop into. We know our regulars by name and order." },
  { icon: Leaf, title: "Authentic brands", text: "The labels you grew up with, from Kerala, Tamil Nadu and beyond, and not watered-down substitutes." },
  { icon: Wallet, title: "Fair prices", text: "Weekly Wallet Savers and Price Cutters keep the monthly shop affordable for families." },
  { icon: MapPin, title: "Rooted in Essex", text: `A local ${site.address.city} business serving Tendring and beyond since ${site.established}.` },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x pt-8">
        <Breadcrumbs items={[{ label: "About" }]} />
        <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-sm font-bold text-brand-600">Established {site.established} in {site.address.city}</p>
            <h1 className="mt-3 text-[40px] leading-[1.05] font-bold sm:text-[56px]">
              A little piece of <span className=" font-semibold text-brand-600">home</span>, on the Essex coast.
            </h1>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">
              {site.legalName} started with a simple idea: nobody should have to drive to London for matta rice, fresh karimeen or a proper
              puttu kutti. Today our shelves hold hundreds of Kerala and South Indian essentials, from everyday rice and spices to the steel and
              clay kitchenware that&apos;s hard to find anywhere else in the UK.
            </p>
            <p className="mt-4 text-[17px] leading-relaxed text-muted">
              Our horse logo stands for what we want to be for every customer: a strong, dependable{" "}
              <b className="text-ink">friend & partner</b>, there for the weekly shop and the festival feast alike.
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
