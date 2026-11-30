import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone, RotateCcw, Store, Truck } from "lucide-react";
import { delivery, site } from "@/lib/site";
import { formatPrice, unsplash } from "@/lib/utils";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Contact, delivery & returns",
  description: `Contact ${site.name} in ${site.address.city}. Delivery areas, collection, opening hours and returns.`,
};

export default function ContactPage() {
  const mapQuery = encodeURIComponent(`${site.address.line1}, ${site.address.city}, ${site.address.postcode}`);
  return (
    <>
      <PageHeader crumbs={[{ label: "Contact" }]} title="Contact and delivery" description="Have a question about a product, delivery or an order? Call, message or email us." image={unsplash("photo-1758745464235-ccb8c1253074", 2000, 700)} />

      <section className="container-x grid gap-4 pt-10 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Phone, title: "Call us", value: site.phone, href: site.phoneHref },
          { icon: MessageCircle, title: "WhatsApp", value: "Message the shop", href: `https://wa.me/${site.whatsapp}` },
          { icon: Mail, title: "Email", value: site.email, href: `mailto:${site.email}` },
          { icon: MapPin, title: "Visit", value: `${site.address.line1}, ${site.address.city}`, href: `https://www.google.com/maps/search/?api=1&query=${mapQuery}` },
        ].map((c) => (
          <a key={c.title} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group rounded-2xl bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-pop">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
              <c.icon className="size-6" />
            </span>
            <p className="mt-5 text-sm font-semibold text-muted">{c.title}</p>
            <p className="mt-0.5 font-bold break-words">{c.value}</p>
          </a>
        ))}
      </section>

      <section className="container-x grid gap-6 pt-12 lg:grid-cols-3">
        <div id="delivery" className="scroll-mt-40 rounded-2xl bg-white p-7 shadow-card lg:col-span-2">
          <h2 className="flex items-center gap-2.5 text-2xl font-bold">
            <Truck className="size-6 text-brand-600" /> Delivery and collection
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-bold">Home delivery</h3>
              <ul className="mt-2 space-y-1.5 text-[16.5px] text-muted">
                <li>Free on orders over {formatPrice(delivery.freeThreshold)}</li>
                <li>{formatPrice(delivery.fee)} on smaller orders</li>
                <li>Minimum order {formatPrice(delivery.minimumOrder)}</li>
                <li>Postcodes: {delivery.areas.join(", ")} (Clacton & Tendring)</li>
                <li>Slots: {delivery.slots.join(", ")}</li>
              </ul>
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-bold">
                <Store className="size-4" /> Click and collect
              </h3>
              <ul className="mt-2 space-y-1.5 text-[16.5px] text-muted">
                <li>Always free, no minimum spend</li>
                <li>Choose your day and time at checkout</li>
                <li>Bring your order number with you</li>
                <li>See your payment options at checkout</li>
              </ul>
            </div>
          </div>
          <div id="returns" className="mt-8 scroll-mt-40 border-t border-line pt-6">
            <h3 className="flex items-center gap-2 font-bold">
              <RotateCcw className="size-4" /> Returns and refunds
            </h3>
            <p className="mt-2 text-[16.5px] leading-relaxed text-muted">
              If something is wrong with your order, contact us with your order number and, if it helps, a photo. You can also contact us
              about cancelling an order or returning an item. Nothing on this page affects your statutory rights.
            </p>
          </div>
        </div>
        <div className="rounded-2xl bg-brand-800 p-7 text-white">
          <h2 className="flex items-center gap-2.5 text-2xl font-bold">
            <Clock className="size-6 text-brand-300" /> Opening hours
          </h2>
          <dl className="mt-6 space-y-3">
            {site.hours.map((h) => (
              <div key={h.days} className="flex justify-between border-b border-white/10 pb-3">
                <dt className="text-brand-100">{h.days}</dt>
                <dd className="font-bold">{h.time}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-brand-100">
            {site.address.line1}
            <br />
            {site.address.city}, {site.address.county}
            <br />
            {site.address.postcode}
          </p>
          <dl className="mt-6 space-y-1 border-t border-white/10 pt-5 text-xs text-brand-100">
            <div>
              <dt className="inline">Company no. </dt>
              <dd className="inline font-bold text-white">{site.company.number}</dd>
            </div>
            <div>
              <dt className="inline">VAT no. </dt>
              <dd className="inline font-bold text-white">{site.company.vat}</dd>
            </div>
            <div>
              <dt className="inline">EORI no. </dt>
              <dd className="inline font-bold text-white">{site.company.eori}</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
