# Clacton Essex Store's: headless storefront

A Next.js storefront for **Clacton Essex Store's Ltd** (Kerala and South Indian groceries, kitchen appliances and footwear), with
**WordPress + WooCommerce as a headless CMS**.

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Partial Prerendering) | Static-fast pages with streamed dynamic parts, great SEO |
| Styling | Tailwind CSS v4 | Brand tokens in `src/app/globals.css` (banana leaf green, turmeric and chilli) |
| CMS / commerce | WordPress + WooCommerce | Staff manage products, stock, prices, orders and recipes in wp-admin |
| Catalogue API | WooCommerce **Store API** (`/wc/store/v1`) | Public, no keys, built into WooCommerce |
| Orders | WooCommerce **REST API v3** (server-only keys) | Orders land in WooCommerce with emails, stock reduction and reports |
| Payments | Stripe Checkout | Card, Apple Pay, Google Pay; PCI handled by Stripe |
| Cart / favourites | Zustand (persisted) | Instant quick-add steppers; server re-prices at checkout |
| Forms | react-hook-form + Zod | One schema shared by the form and the API |
| Caching | `use cache` + tags, revalidated by webhook | Pages served from cache, refreshed seconds after a wp-admin edit |

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

With no `.env.local`, the site runs in **demo mode** on the local catalogue generated from the
store's CSV. It shows the 59 hand-checked products in `src/data/showcase.json`. Set `LOCAL_CATALOG=full` to show
all 752 imported products. The importer leaves out the 36 vegetables in the sheet because the shop doesn't sell them. Checkout works end to end but nothing is saved or charged.

## Connect WordPress

1. Install WordPress + WooCommerce (any host). Set currency to **GBP**.
2. **Import products:** WooCommerce > Products > Import, then choose `wordpress/woocommerce-products.csv`.
   This file is produced by `npm run import:csv` from the raw store export, with cleaned names, merged
   categories, sale prices, "Wallet Saver / Price Cutter / Special Offer" tags, brands and pack sizes.
3. Upload product photos in wp-admin. They appear on the storefront automatically; until then, each
   product shows a category-coloured placeholder.
4. **REST API key:** WooCommerce > Settings > Advanced > REST API > Add key (Read/Write).
5. **Cache refresh:** copy `wordpress/headless-revalidate.php` to `wp-content/mu-plugins/` and add the
   two constants it documents to `wp-config.php`. (Or create WooCommerce webhooks for Product
   created/updated/deleted to `https://your-site/api/revalidate` with `WOOCOMMERCE_WEBHOOK_SECRET`.)
6. Copy `.env.example` to `.env.local` and fill it in.
7. **Stripe:** add keys, then a webhook for `checkout.session.completed` and
   `checkout.session.expired` to `/api/stripe/webhook`. Paid orders move to *Processing* in WooCommerce.

Recipes / blog posts come from normal WordPress **Posts** and show at `/recipes`.

## Brands

- Brands are listed in `src/data/brands.json`. `match` finds each brand's products by name during the import.
- Only brands in the product sheet are listed, and a brand appears on the site once it has a product online.
  "BR" and "Bramins" in the sheet are Brahmins. "Shree Ram" is Sreeram.
- With WooCommerce, the site uses the built-in brands (Products > Brands). **This hasn't been tested on a live store.**
- Customers can choose several brands, and the filter stays in the link, for example `/shop?brand=ajmi,periyar`.

## Kitchen and footwear

- These are the shop's main sellers. `MAIN_CATEGORIES` in `src/lib/category-meta.ts` puts them first in the home
  category grid, the category strip and the footer. Their home page sections are in `src/components/home/Showcases.tsx`.
- Customers can filter shoes by women's or men's styles. Set `"department": "women"` or `"men"` in `showcase.json`,
  or add the `Womens` or `Mens` tag in WooCommerce. **The WooCommerce filter hasn't been tested on a live store.**
- Stylo 2006 and Nexo 2999 only appear under All styles until the shop confirms who they're for.

## Wholesale prices

- The quantities and discounts are set once in `src/lib/wholesale.ts`. **The current rates are placeholders.**
- The basket and `/api/checkout` use the same calculation, and the API always works out the price again.
- Discounts apply to each product separately, never on top of a sale price.
- To include a product, set `"wholesale": true` in `showcase.json`, or add the `Wholesale` tag in WooCommerce.
- The current wholesale products are staple foods treated as zero-rated for VAT. Ask the shop's accountant to
  confirm this, and check how WooCommerce calculates VAT on discounted items before going live.

## Before launch (TODO)

- Confirm the wholesale rates, minimum quantities and eligible products
- Confirm shoe sizes, especially Kasilas 303 and Stylo 2006, where the sheet and flyers disagree.
  Stock is currently held for each style, not each size.
- Confirm the Preethi mixer's exact model, voltage, plug and UK compliance
- Confirm the Pigeon InstaMini's exact model and price. The sheet lists a price of £26.80 and VAT of £5.80, which
  don't match a VAT-inclusive price at 20%. The product page currently says the price includes 20% VAT.
- Confirm the rules for "2 + 1" offers. The basket doesn't apply them automatically.
- Keep written permission for brand images on file, and replace the Flipkart photo: see `IMAGE-SOURCES.md`
- Confirm the returns and cancellation policy, and provide food allergen information

- Confirm opening hours (contact details and company numbers are already set): `src/lib/site.ts`
- Delivery fee, free-delivery threshold, minimum order, postcode areas and slots: `delivery` in `src/lib/site.ts`
- Replace stock photos with the shop's own where possible: `src/lib/category-meta.ts`
- Terms & privacy pages, cookie notice, and the Stripe account in live mode

## Project map

```
src/app/                 routes (home, shop, category, brands, wholesale, product, deals, cart, checkout, recipes, about, contact)
src/app/api/             checkout, search, revalidate, stripe/webhook
src/lib/catalog.ts       cached data facade (WooCommerce or local JSON)
src/lib/woocommerce.ts   Store API + REST API + WP posts client
src/lib/wholesale.ts     wholesale rates and price calculation
src/lib/checkout.ts      shared Zod schema, totals, delivery rules
src/components/          layout, product, cart, shop, home sections
scripts/import-csv.mjs   raw CSV to catalog.json + WooCommerce import CSV
wordpress/               WooCommerce import file + mu-plugin
```
