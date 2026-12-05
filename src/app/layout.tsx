import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { site } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileTabBar } from "@/components/layout/MobileNav";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WholesaleLoader } from "@/components/wholesale/WholesaleLoader";
import { Snowfall } from "@/components/season/ChristmasDecor";
import { ComboProvider } from "@/components/combos/ComboProvider";
import { getComboOffers } from "@/lib/combos-server";
import { christmasThemeOn } from "@/lib/season";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Asian Groceries, Kitchenware and Footwear`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GB",
    images: [{ url: "/brand/logo-full.jpg", width: 1159, height: 1357, alt: site.legalName }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a4730",
  width: "device-width",
  initialScale: 1,
};

const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "GroceryStore",
  name: site.legalName,
  url: site.url,
  telephone: site.phoneHref.replace("tel:", ""),
  email: site.email,
  image: `${site.url}/brand/logo-full.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.line1,
    addressLocality: site.address.city,
    addressRegion: site.address.county,
    postalCode: site.address.postcode,
    addressCountry: "GB",
  },
  vatID: site.company.vat,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [christmas, offers] = await Promise.all([christmasThemeOn(), getComboOffers()]);
  return (
    <html lang="en-GB" data-scroll-behavior="smooth" data-season={christmas ? "christmas" : undefined} className={poppins.variable}>
      <body className="flex min-h-dvh flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd).replace(/</g, "\\u003c") }} />
        <a href="#main" className="sr-only z-[100] rounded-lg bg-brand-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <ComboProvider offers={offers}>
          <Header christmas={christmas} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer christmas={christmas} />
          {christmas && <Snowfall />}
          <MobileTabBar />
          <WhatsAppFloat />
          <CartDrawer />
          <WholesaleLoader />
        </ComboProvider>
        <Toaster
          position="top-center"
          offset={{ top: 124 }}
          mobileOffset={{ top: 100 }}
          toastOptions={{ classNames: { toast: "!rounded-xl !border-line !font-sans", actionButton: "!bg-brand-500 !rounded-lg" } }}
        />
      </body>
    </html>
  );
}
