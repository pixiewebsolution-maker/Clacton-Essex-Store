import Link from "next/link";
import { cacheLife } from "next/cache";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getCategories } from "@/lib/catalog";
import { mainFirst } from "@/lib/category-meta";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";
import { ChristmasTree, SnowEdge } from "@/components/season/ChristmasDecor";

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Brands", href: "/brands" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Offers", href: "/deals" },
  { label: "Recipes", href: "/recipes" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const help = [
  { label: "Delivery information", href: "/contact#delivery" },
  { label: "Returns and refunds", href: "/contact#returns" },
  { label: "Food bank donations", href: "/contact#food-bank" },
  { label: "Wholesale login", href: "/wholesale/login" },
  { label: "My basket", href: "/cart" },
  { label: "Favourites", href: "/wishlist" },
  { label: "Checkout", href: "/checkout" },
];

// Card logos only appear once Stripe is connected.
const cardEnabled = Boolean(process.env.STRIPE_SECRET_KEY);

function Social({ label, href, path }: { label: string; href: string; path: string }) {
  if (href === "#") return null; // no profile link yet
  return (
    <a href={href} aria-label={label} className="grid size-9 place-items-center rounded-full bg-brand-100 text-brand-500 transition hover:bg-brand-500 hover:text-white">
      <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden>
        <path d={path} />
      </svg>
    </a>
  );
}

/** A festive band above the footer while the Christmas theme is on. */
function ChristmasBand() {
  return (
    <div className="relative overflow-hidden bg-brand-800 text-white">
      <SnowEdge className="absolute inset-x-0 top-0 h-5 w-full sm:h-7" />
      <ChristmasTree className="absolute bottom-0 left-[3%] hidden h-24 w-20 opacity-25 lg:block" lights={false} />
      <ChristmasTree className="absolute right-[2%] bottom-0 hidden h-32 w-28 opacity-25 lg:block" lights={false} />
      <div className="container-x flex flex-col items-center justify-between gap-5 pt-12 pb-9 text-center sm:flex-row sm:pt-14 sm:text-left">
        <div className="flex items-center gap-4">
          <ChristmasTree className="h-12 w-10 shrink-0" />
          <div>
            <p className="text-xl font-bold sm:text-2xl">Merry Christmas from all of us at the shop</p>
            <p className="mt-1 text-white/75">Thank you for shopping with us this year.</p>
          </div>
        </div>
        <Link href="/christmas" className="btn-primary !bg-white !text-brand-800 hover:!bg-brand-50">
          Shop Christmas treats
        </Link>
      </div>
    </div>
  );
}

export async function Footer({ christmas = false }: { christmas?: boolean }) {
  const categories = await getCategories();
  return (
    <footer className="mt-20 pb-20 sm:mt-28 lg:pb-0">
      {christmas && <ChristmasBand />}
      <div className="bg-surface text-muted">
        <div className="container-x grid gap-10 py-16 sm:py-20 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr]">
          <div>
            <Logo className="h-36" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              Asian groceries, kitchenware and footwear in {site.address.city}.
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
            { title: "Quick links", links: quickLinks },
            { title: "Customer service", links: help },
            { title: "Categories", links: mainFirst(categories).slice(0, 8).map((c) => ({ label: c.name, href: `/category/${c.slug}` })) },
          ].map((col) => (
            <div key={col.title}>
              <h3 className="text-base font-semibold text-ink">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition hover:text-brand-500">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="text-base font-semibold text-ink">Contact us</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-500" />
                {site.address.line1}, {site.address.city}, {site.address.postcode}
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-500" />
                <a href={site.phoneHref} className="hover:text-brand-500">{site.phone}</a>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-500" />
                <a href={`mailto:${site.email}`} className="break-all hover:text-brand-500">{site.email}</a>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-500" />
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
        <div className="border-t border-line">
          <div className="container-x flex flex-col items-center justify-between gap-4 py-5 text-xs sm:flex-row">
            <p className="text-center sm:text-left">
              © <Year /> {site.legalName}. Registered in England and Wales, company no. {site.company.number}. VAT no. {site.company.vat}.
            </p>
            <div className={cn("flex flex-wrap items-center justify-center gap-2", !cardEnabled && "hidden")}>
              {["VISA", "Mastercard", "Amex", "Apple Pay", "Google Pay"].map((p) => (
                <span key={p} className="rounded bg-white px-2 py-1 text-[12px] font-bold text-ink">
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
