import type { Metadata } from "next";
import { Clock, HandHeart, Mail, MapPin, MessageCircle, Phone, RotateCcw, Store, Truck } from "lucide-react";
import { delivery, site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Contact, delivery & returns",
  description: `Contact ${site.name} in ${site.address.city}. Delivery areas, collection, opening hours and returns.`,
};

// TODO: confirm these details with the shop before launch
const FOOD_BANK = {
  steps: [
    "Call, message or email us before you bring anything in.",
    "Tell us what you'd like to give. We'll let you know whether we can accept it.",
    "We'll agree a day and time for you to bring it to the shop.",
  ],
  good: ["Rice, flour, pasta and cereal", "Lentils, beans and pulses", "Tinned vegetables, fish and fruit", "Cooking oil, tea, coffee and long-life milk"],
  avoid: ["Opened, damaged or unlabelled packs", "Food that's past its date", "Home-made, fresh, chilled or frozen food", "Alcohol"],
};

export default function ContactPage() {
  const foodBankMessage = encodeURIComponent("Hello, I would like to donate food to the food bank.");
  const mapQuery = encodeURIComponent(`${site.address.line1}, ${site.address.city}, ${site.address.postcode}`);
  return (
    <>
      <PageHeader crumbs={[{ label: "Contact" }]} title="Contact and delivery" description="Have a question about a product, delivery or an order? Call, message or email us." banner="page-contact" />

      <Reveal as="section" stagger className="container-x grid gap-5 pt-12 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: Phone, title: "Call us", value: site.phone, href: site.phoneHref },
          { icon: MessageCircle, title: "WhatsApp", value: "Message the shop", href: `https://wa.me/${site.whatsapp}` },
          { icon: Mail, title: "Email", value: site.email, href: `mailto:${site.email}` },
          { icon: MapPin, title: "Visit", value: `${site.address.line1}, ${site.address.city}`, href: `https://www.google.com/maps/search/?api=1&query=${mapQuery}` },
        ].map((c) => (
          <a key={c.title} href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="lift group rounded-2xl border border-line bg-white p-6 hover:border-brand-300">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
              <c.icon className="size-6" />
            </span>
            <p className="mt-5 text-sm font-semibold text-muted">{c.title}</p>
            <p className="mt-0.5 font-bold break-words">{c.value}</p>
          </a>
        ))}
      </Reveal>

      <Reveal as="section" stagger className="container-x grid gap-6 pt-14 lg:grid-cols-3">
        <div id="delivery" className="scroll-mt-40 rounded-2xl border border-line bg-white p-7 shadow-card lg:col-span-2">
          <h2 className="flex items-center gap-2.5 text-2xl font-bold">
            <Truck className="size-6 text-brand-600" /> Delivery and collection
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-bold">Home delivery</h3>
              <ul className="mt-2 space-y-1.5 text-[17px] text-muted">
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
              <ul className="mt-2 space-y-1.5 text-[17px] text-muted">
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
            <p className="mt-2 text-[17px] leading-relaxed text-muted">
              If something is wrong with your order, contact us with your order number and, if it helps, a photo. You can also contact us
              about cancelling an order or returning an item. Nothing on this page affects your statutory rights.
            </p>
          </div>
        </div>
        <div className="rounded-2xl bg-brand-700 p-7 text-white shadow-card">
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
      </Reveal>

      <section id="food-bank" aria-labelledby="food-bank-heading" className="mt-20 scroll-mt-28 bg-brand-50 py-16 sm:py-24">
        <Reveal stagger className="container-x grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
          <div>
            <HandHeart className="size-12 text-brand-500" strokeWidth={1.75} />
            <h2 id="food-bank-heading" className="mt-4 text-[34px] leading-[1.1] text-balance sm:text-[48px]">
              Food bank donations
            </h2>
            <p className="mt-4 max-w-lg text-lg">
              Would you like to donate food to the food bank? Contact us first and we&apos;ll tell you what&apos;s needed and how you can help.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={site.phoneHref} className="btn-primary">
                <Phone className="size-5" /> Call us
              </a>
              <a href={`https://wa.me/${site.whatsapp}?text=${foodBankMessage}`} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <MessageCircle className="size-5" /> Message us on WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
            <h3 className="text-xl">How to donate</h3>
            <ol className="mt-4 space-y-3">
              {FOOD_BANK.steps.map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-500 text-sm font-black text-white">{i + 1}</span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-7 grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
              {[
                { title: "Suggested items", note: "Unopened and in date", items: FOOD_BANK.good, dot: "bg-brand-500" },
                { title: "Please don't bring", note: null, items: FOOD_BANK.avoid, dot: "bg-muted" },
              ].map((list) => (
                <div key={list.title}>
                  <h3 className="text-lg">{list.title}</h3>
                  {list.note && <p className="text-sm font-bold text-brand-700">{list.note}</p>}
                  <ul className="mt-3 space-y-2 text-base">
                    {list.items.map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <span className={`mt-2.5 size-2 shrink-0 rounded-full ${list.dot}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
