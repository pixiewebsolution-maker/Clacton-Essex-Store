# Clacton Essex Store's: headless storefront

A Next.js storefront for **Clacton Essex Store's Ltd** (Kerala & South Indian groceries), with
**WordPress + WooCommerce as a headless CMS**.

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Partial Prerendering) | Static-fast pages with streamed dynamic parts, great SEO |
| Styling | Tailwind CSS v4 | Brand tokens in `src/app/globals.css` (navy & leaf from the logo) |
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
store's CSV (788 products, 15 categories). Checkout works end to end but nothing is saved or charged.

## Connect WordPress

1. Install WordPress + WooCommerce (any host). Set currency to **GBP**.
2. **Import products:** WooCommerce â€º Products â€º Import â†’ upload `wordpress/woocommerce-products.csv`.
   This file is produced by `npm run import:csv` from the raw store export, with cleaned names, merged
   categories, sale prices, "Wallet Saver / Price Cutter / Special Offer" tags and pack sizes.
3. Upload product photos in wp-admin. They appear on the storefront automatically; until then, each
   product shows a category-coloured placeholder.
4. **REST API key:** WooCommerce â€º Settings â€º Advanced â€º REST API â†’ Add key (Read/Write).
5. **Cache refresh:** copy `wordpress/headless-revalidate.php` to `wp-content/mu-plugins/` and add the
   two constants it documents to `wp-config.php`. (Or create WooCommerce webhooks for Product
   created/updated/deleted â†’ `https://your-site/api/revalidate` with `WOOCOMMERCE_WEBHOOK_SECRET`.)
6. Copy `.env.example` â†’ `.env.local` and fill it in.
7. **Stripe:** add keys, then a webhook for `checkout.session.completed` and
   `checkout.session.expired` â†’ `/api/stripe/webhook`. Paid orders move to *Processing* in WooCommerce.

Recipes / blog posts come from normal WordPress **Posts** and show at `/recipes`.

## Before launch (TODO)

- Confirm opening hours (contact details and company numbers are already set): `src/lib/site.ts`
- Delivery fee, free-delivery threshold, minimum order, postcode areas and slots: `delivery` in `src/lib/site.ts`
- Replace Unsplash category photos with the shop's own photography: `src/lib/category-meta.ts`
- Terms & privacy pages, cookie notice, and the Stripe account in live mode

## Project map

```
src/app/                 routes (home, shop, category, product, deals, cart, checkout, recipes, about, contact)
src/app/api/             checkout, search, revalidate, stripe/webhook
src/lib/catalog.ts       cached data facade (WooCommerce or local JSON)
src/lib/woocommerce.ts   Store API + REST API + WP posts client
src/lib/checkout.ts      shared Zod schema, totals, delivery rules
src/components/          layout, product, cart, shop, home sections
scripts/import-csv.mjs   raw CSV â†’ catalog.json + WooCommerce import CSV
wordpress/               WooCommerce import file + mu-plugin
```
