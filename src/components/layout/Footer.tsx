import Link from "next/link";
import { cacheLife } from "next/cache";
import { BadgePercent, Clock, Mail, MapPin, Phone, RotateCcw, ShieldCheck, Store, Truck } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { delivery, site } from "@/lib/site";
import { Logo } from "@/components/brand/Logo";
import { Reveal } from "@/components/ui/Reveal";

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const features = [
  { icon: BadgePercent, title: "Best prices and offers", text: "Weekly Wallet Savers" },
  { icon: Truck, title: "Free delivery", text: `On orders over £${delivery.freeThreshold}` },
  { icon: Store, title: "Click and collect", text: "Free from our store" },
  { icon: ShieldCheck, title: "Secure payment", text: "Card, Apple Pay, Google Pay" },
  { icon: RotateCcw, title: "Easy returns", text: "Within 48 hours" },
];

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Offers", href: "/deals" },
  { label: "Recipes", href: "/recipes" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const help = [
  { label: "Delivery information", href: "/contact#delivery" },
  { label: "Returns and refunds", href: "/contact#returns" },
  { label: "My basket", href: "/cart" },
  { label: "Favourites", href: "/wishlist" },
  { label: "Checkout", href: "/checkout" },
];

function Social({ label, href, path }: { label: string; href: string; path: string }) {
  return (
    <a href={href} aria-label={label} className="grid size-9 place-items-center rounded-full bg-white/10 transition hover:bg-brand-500">
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
        <path d={path} />
      </svg>
    </a>
  );
}

export async function Footer() {
  const categories = await getCategories();
  return (
    <footer className="mt-20 pb-20 lg:pb-0">
      <div className="border-y border-line bg-brand-50">
        <Reveal as="ul" stagger className="container-x grid grid-cols-2 gap-6 py-8 sm:grid-cols-3 lg:grid-cols-5">
          {features.map((f) => (
            <li key={f.title} className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-brand-600 shadow-card">
                <f.icon className="size-6" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold">{f.title}</span>
                <span className="mt-0.5 block text-xs text-muted">{f.text}</span>
              </span>
            </li>
          ))}
        </Reveal>
      </div>

      <div className="bg-brand-900 text-white/80">
        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr]">
          <div>
            <div className="inline-flex rounded-xl bg-white p-2.5">
              <Logo />
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              Your friend and partner for Kerala and South Indian groceries in Essex since {site.established}.
            </p>
            <div className="mt-5 flex gap-2">
              <Social label="Facebook" href={site.social.facebook} path="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v2H7v4h2v9h4v-9h3l1-4h-4V9c0-.6.4-1 1-1z" />
              <Social
                label="Instagram"
                href={site.social.instagram}
                path="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15 2 14.7 2 12 2z"
              />
              <Social
                label="TikTok"
                href={site.social.tiktok}
                path="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z"
              />
            </div>
          </div>

          {[
            { title: "Quick Links", links: quickLinks },
            { title: "Customer Service", links: help },
            { title: "Categories", links: categories.slice(0, 6).map((c) => ({ label: c.name, href: `/category/${c.slug}` })) },
          ].map((col) => (
            <div key={col.title}>
              <h3 className="text-base font-bold text-white">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition hover:text-brand-200">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-base font-bold text-white">Contact Us</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-300" />
                {site.address.line1}, {site.address.city}, {site.address.postcode}
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-300" />
                <a href={site.phoneHref} className="hover:text-white">{site.phone}</a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-300" />
                <a href={`mailto:${site.email}`} className="break-all hover:text-white">{site.email}</a>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-300" />
                <span>
                  {site.hours.map((h) => (
                    <span key={h.days} className="block">
                      {h.days}: {h.time}
                    </span>
                  ))}
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex flex-col items-center justify-between gap-4 py-5 text-xs sm:flex-row">
            <p className="text-center sm:text-left">
              © <Year /> {site.legalName}. Registered in England and Wales, company no. {site.company.number}. VAT no. {site.company.vat}.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {["VISA", "Mastercard", "Amex", "Apple Pay", "Google Pay"].map((p) => (
                <span key={p} className="rounded bg-white px-2 py-1 text-[10px] font-bold text-ink">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
