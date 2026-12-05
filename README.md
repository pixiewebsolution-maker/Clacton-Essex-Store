# Clacton Essex Store's: headless storefront

A Next.js storefront for **Clacton Essex Store's Ltd** (Asian groceries, kitchenware and footwear), with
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
shop's product list. It shows the hand-checked products in `src/data/showcase.json`, plus every other product that
has the shop's own photo. Set `LOCAL_CATALOG=full` to show every imported product, photo or not. The importer leaves out the 36 vegetables in the sheet because the shop doesn't sell them. Checkout works end to end but nothing is saved or charged.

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

## Products and photos

`npm run import:csv` reads `../ASSETS/Clacton Essex Store's - website products.csv` when it's there. That's the
product list from the shop's previous store.link website (3 December 2026), with names, prices, offers and a photo
link for each product. Otherwise it reads the older sheet export.

`npm run photos` saves each product's photo from that website into `public/products/all/`, then run
`npm run import:csv` again so the catalogue uses them. The WooCommerce import file includes the photo links too, so
WooCommerce can fetch the photos while the old website is still online.

The site shows 12 categories: rice, atta and flours, breakfast, spices, pulses, snacks and sweets, pickles, oil and
ghee, pantry, fish and meat, kitchen, and footwear. Products in the sheet's other categories (frozen and household)
aren't listed. The list is `SHOWN` in `src/lib/local-catalog.ts`.

The home page's **Daily fresh** section shows the products in `src/data/daily-fresh.json` (the fresh chapathis and
batter), which are listed under Breakfast.

## Brands

- Brands are listed in `src/data/brands.json`. `match` finds each brand's products by name during the import.
- Only brands in the product sheet are listed, and a brand appears on the site once it has a product online.
  "BR" and "Bramins" in the sheet are Brahmins. "Shree Ram" is Sreeram.
- With WooCommerce, the site uses the built-in brands (Products > Brands). **This hasn't been tested on a live store.**
- Customers can choose several brands, and the filter stays in the link, for example `/shop?brand=ajmi,periyar`.

## Kitchen and footwear

- These are the shop's main sellers. `MAIN_CATEGORIES` in `src/lib/category-meta.ts` puts them first in the home
  category grid, the category strip and the footer. Their home page sections are in `src/components/home/Showcases.tsx`.
- Footwear is shown as one range, with no separate women's and men's sections.

## Banners and pictures

Each hero banner is one finished picture. Its products, text and button are part of the image.
`src/data/banners.json` controls which banners the site uses. Category pictures and the large photos on the home
and About pages have no text, and are listed in `src/data/pictures.json`.

| Picture | Size |
| --- | --- |
| Home banner (`home-*`) | 2400 x 900px for tablets and computers, and 1080 x 1350px for phones |
| Banner between home page sections (`home-promo`) | 2400 x 760px for tablets and computers, and 1080 x 1200px for phones |
| Other banners (`page-*`, `category-*`, `brand-*`) | 2400 x 700px for tablets and computers, and 1080 x 960px for phones |
| Category picture (`tile-*`) | 1000 x 1000px |
| Large photo (`feature-*`) | 1600 x 1200px |

**Use your own picture** (from Canva or Photoshop, for example)

1. Make it exactly the size shown above. Banners need both sizes. On home banners, keep text and products away
   from the side arrows and the dots at the bottom.
2. Save it in `public/banners/` with a **new filename**. Returning visitors may still see an old picture if you
   reuse its name.
3. For a banner, change `wide`, `phone` and `alt` in `src/data/banners.json`. `alt` should match the words in the
   picture. On all `home-*` banners, `href` is the page it opens. For any other picture, change its filename in
   `src/data/pictures.json`.
4. Remove that picture from `banners/designs.json`. Otherwise, `npm run banners` will replace yours.

**Poster style**

Every banner and picture except the `feature-about` photo and `backdrop` is made in the style of the shop's printed
posters, which are kept in `banners/reference/` as the model.

Home banners, promos, the large `feature-*` pictures and the `category-*` and `brand-*` banners are full posters,
packed like the printed ones:

- the shop's badge and a script sign-off
- the products standing large in the scene
- a headline plate with a script line, and a ribbon underneath
- a row of four features
- a band with "We deliver wholesale & retail", the WhatsApp number and, on wide banners, the address

Category and brand banners on phones are shorter, so they leave out the row of features and keep the band to one
line. A brand banner shows the brand's logo beside the shop's badge, in place of the sign-off.

The other page banners (`page-*`) are lighter: a script line, a headline and a ribbon on the scene. Category
pictures (tiles) show only the products in the scene.

| Setting | What it does |
| --- | --- |
| `poster` | The scene behind the products, from `posterScenes`: `xmas-red`, `xmas-gold`, `xmas-kitchen`, `rice`, `breakfast`, `kitchen`, `footwear`, `fish`, `pantry`, `sweets` or `spices` |
| `kicker` | The short script line above the headline |
| `title` | The headline |
| `text` | The words on the ribbon. Keep them to one short line. |
| `cta` | The button on wide home banners |
| `features` | Full posters only: four `[icon, first line, second line]` items, with icon names from [Lucide](https://lucide.dev/icons). Without it, the poster shows the shop's services. `false` hides the row. |
| `burst` | Full posters only: a star with a price. `{"from": "footwear"}` shows the lowest in-stock price in that category, read from `src/data/catalog.json`, so it's always real. `match` limits it to product names containing those words. |
| `signoff` | Full posters only: the script line beside the badge. Defaults to "Freshness. Quality. Always." from the shop's posters. |
| `products` | `name`, `h` (how tall it is compared with the others) and, on full posters, `gap` (a negative number overlaps the product before it) |
| `logo` | Brand banners: the logo file in `public/brands/`. `logoBack` sets the colour behind it. |
| `phoneFeatures` | Category and brand banners: `true` shows the row of features on the phone version too |
| `phone` | A different set of products for the phone version |

Each scene in `posterScenes` has its colours (`theme`, from `banners/poster.mjs`) and, for the wide and phone
pictures, where the table is (`table`, from the top). Full posters move the scene so its table meets the
products. The lighter banners use `area` (from the left) for the part of the table the products may use, and
`"layout": "centre"` puts their words in the middle at the top.

The scenes in `banners/scenes/` were made with Figma's image generator and contain no products or words. The
product photos and the words are added on top, so pack labels are never redrawn. To add a scene, save a wide picture
(about 2.3 times as wide as it is tall) as `<name>-wide.webp` and a 4:5 picture as `<name>-phone.webp`, with a calm
area for the words and an empty table for the products. Then add it to `posterScenes`.

The phone number, address and delivery threshold come from `shop` in `scripts/build-banners.mjs`. Rebuild the
banners if any of them changes.

**Change one of our designs**

1. Edit its text, backdrop or products in `banners/designs.json`. The settings below are for the older studio style.

   | Setting | What it does |
   | --- | --- |
   | `backdrop` | One of the colours at the top of the file: `sage`, `mist`, `stone`, `forest` or `pine` |
   | `room` | The setting behind the products: `kitchen` (tiled wall and marble worktop), `pantry` (plaster wall and terrazzo counter), `plaster` (plaster wall only), `counter` (marble, for food shown on plates) or `festive` (fairy lights, a dark marble table, snow, a decorated Christmas tree, Santa and a pile of presents). Leave it out for the plain curved backdrop. The colours still come from `backdrop`. |
   | `scene` | Leave it out to stand products in the studio. `float` puts shoes in front of the wall, and `plates` shows round photos. |
   | `name` | The product's image filename without `.webp` |
   | `h` | How tall the product is compared with the others |
   | `up` | The height of the stone block underneath |
   | `gap` | The space before the product. Use a minus number to overlap the one before it. |
   | `z` | Moves the product closer to the front |
   | `at` | Where a `float` or `plates` item sits, from `[0, 0]` (top left) to `[1, 1]` (bottom right) |
   | `phone` | A different set of products for the phone version |

2. Run `npm run banners -- rice --preview` to save drafts in `banners/preview/` without changing the site. Replace
   `rice` with part of the picture's name.
3. Run `npm run banners -- rice` to make the final pictures and update both lists. Chrome or Edge must be
   installed, and you need to be online so the font can load. Each changed picture gets a new filename. Old files
   aren't deleted, so remove them once the site no longer uses them.

`banners/studio.js` draws the room, tiles, worktop, lights and shadows in 3D. The product photos are
placed on top, so their labels are never redrawn. The room's pattern fades behind the text so the words stay easy
to read. The Christmas tree, Santa, presents and snow are vector drawings in `banners/christmas.mjs`, and
`festive()` in `scripts/build-banners.mjs` decides where they go: Santa and the tree on the right of wide banners,
and on either side of the products on phone banners.

The `home` list in `banners.json` sets the order of the home page slides. The `promo` list chooses the single
banner between Shop by category and Current offers: the first one in the list that's showing now is used. Keep to
one, so the page doesn't feel crowded.

**Seasonal banners.** Give a design `from` and `until` dates, such as `"from": "2026-11-24", "until": "2026-12-25"`.
The banner only appears between those days (UK time, both days included). It turns on or off within an hour. The
Christmas banners (`home-christmas-cakes`, `home-christmas-offers`, `home-christmas-gifts` and `home-promo-christmas`)
work like this.
The Christmas offers banner shows products that were on offer on 2 December 2026, so check it if the offers change.
For next year, change the dates in `banners/designs.json` and run `npm run banners -- christmas`.

**Christmas theme.** Staff switch it on or off in wp-admin under **Settings > Storefront** (added by
`wordpress/headless-revalidate.php`). While it's on, the site shows fairy lights under the header, light snow, a
festive announcement bar and footer, the Christmas banners and the "Christmas treats" section. Untick it and the site
goes back to normal within a few seconds. If WordPress can't be reached, the normal theme is used. In demo mode,
`"theme"` in `src/data/christmas.json` switches it. The code is in `src/lib/season.ts` and
`src/components/season/ChristmasDecor.tsx`. The Christmas banners and section still keep to their dates.

**Christmas treats.** The `/christmas` page and the home page's "Christmas treats" section list the plum cakes and
other treats in `src/data/christmas.json`, in that order. Products that are out of stock are left out. The home page
section only appears between the `from` and `until` dates in that file. The page itself always works.

Pages without their own banner, such
as search results, show their title over the `backdrop` banner. A category without its own banner uses its
WordPress photo, if it has one.

**Prices aren't included in the banners, so price changes won't make them wrong.** The Offers and Wholesale
banners show products that qualified on 1 December 2026, so update those banners when the products change.

After the site goes live, changes to these pictures need a new deployment. They can't be changed in WordPress yet.
A category photo added in WordPress is used on its category card instead of our picture.

## Product dates

Products can show a **manufactured** date and either a **use by** or **best before** date. Products without dates
show nothing extra.

- **Product page:** all the dates appear in a panel above **Add to basket**, with a short note explaining the label.
- **Product cards:** only the use by or best before date appears, and only if it's in a standard format.
- **Use by** is for food that could be unsafe after that date. **Best before** is about quality. Use the one printed
  on the pack. If both are filled in, the site shows the use by date.
- Enter dates as `2027-08-14`, or `2027-08` if the pack only shows a month. Older text, such as `DEC 26`, appears on
  the product page exactly as it was entered, but not on cards.
- Dates aren't saved in Favourites, because they could be from an older batch.

`src/data/sample-dates.json` has **made-up dates** for previewing the design. They only appear with `npm run dev`,
when WooCommerce isn't connected, and the product page marks them as "Sample dates". They never appear on the live
site.

**Still to do:** add the date fields in WordPress, then read them in `mapProduct` in `src/lib/woocommerce.ts`. At
the moment, WooCommerce can only supply a "Best before" date from the short description. Before showing use by
dates to customers:

- **Stop showing products for sale when it's too late to order them.** Checkout blocks them (see below), but they can
  still be seen and added to the basket.
- Test the checkout rule again with real dates. It relies on the date in WordPress, so that date must be right.
  Changing the collection or delivery day after someone orders needs its own check.
- Decide how staff will update the dates when a new batch arrives, and what to show if the shop has several batches.
- Remember that pages can show saved data for a while, so a changed date may not appear straight away.

## Enjoy soon

"Enjoy soon" helps sell products before their date, without making them look like old stock. It appears on the home
page after Kitchen and Footwear, and as a filter on product lists (`?soon=1`). Both show the **soonest dates first**,
and customers can choose a different order when using the filter. Both are hidden when no products qualify.

Products must be in stock and have the right number of days left. Change the limits in `enjoySoon` in
`src/lib/site.ts`, and **confirm them with the shop**:

| Date | Included when it has |
| --- | --- |
| Use by | 2 to 5 days left |
| Best before | 7 to 60 days left (a month-only date lasts until the end of that month) |

- Products past their date, or too close to it, are left out. So are dates that can't be read, and use by dates
  without a day.
- The list uses today's date in the UK and is worked out again each day.
- Prices don't change automatically. To offer a discount, set a sale price in WooCommerce.
- Keep the wording positive but honest. Always show the date, and don't describe these products as "fresh", "new" or
  "just in".

**Checkout blocks unsafe orders.** The server stops an order if the chosen day is after a product's use by date, or
if it's too late to deliver the product or have it ready to collect in time. Best before dates don't block orders,
because they're about quality.

**Still to do:** connect this to WooCommerce in `wooProducts` in `src/lib/woocommerce.ts`. Until then, the section
and filter stay hidden when WooCommerce is connected.

If the dev server doesn't pick up a product date change at checkout, restart it.

## Wholesale accounts

Everyone can see the products and buy them at the normal price. Only **approved wholesale customers who are
logged in** can see bulk rates and get bulk discounts.

**Set up**

1. Copy `wordpress/clacton-wholesale.php` to `wp-content/mu-plugins/`.
2. Create a secret. It must be at least 32 characters:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Add the secret to `wp-config.php` as `CES_WHOLESALE_SECRET`, and to the storefront's settings as
   `WHOLESALE_API_SECRET`. Set `HEADLESS_FRONTEND_URL` in `wp-config.php` too, because the email links use it.
   Both sites must use HTTPS. Never commit the secret.
4. In WooCommerce > **Wholesale discounts**, set the real rates and the email address for new applications.
   **The default rates (5%, 8% and 12%) are placeholders.**
5. Set up email sending in WordPress, for example with an SMTP plugin, and send a test. Customers need the
   approval email to set their password.
6. The import file marks the current wholesale products. To change this later, edit a product and use
   **Bulk discount available** in the General tab. The old public "Wholesale" tag is no longer used, so remove it
   from any products that were imported earlier.

**How it works**

- Applications are in WooCommerce > **Wholesale applications**, where staff can approve or reject them, or
  remove access. Anyone who can manage WooCommerce can see them.
- When staff approve an application, the customer is emailed a link that works once, for 24 hours, to set a
  password. If someone has already registered with that email, their old password stops working unless the
  address was already confirmed through one of these links.
- Logins last 14 days. Logging out ends that login. Changing the password or removing access ends all of them.
- Rates are never included in the public website files. The server asks WordPress for them on every visit and
  order. If it can't confirm that a customer is approved, they pay the normal price.
- Checkout compares its total with the one the customer saw. If they're different, the customer sees the new
  total before they can order.
- Each discount applies to one basket line, and never on top of a sale price. Orders from wholesale customers are
  linked to their account in WooCommerce.
- If WordPress isn't connected, nobody gets a discount. In development, the form shows its success message but
  saves nothing. On the live site, it asks people to call or message instead.

**Security and privacy**

- If a security plugin blocks repeated failed logins by IP address, allow the storefront server's address.
  Otherwise, one person guessing passwords could block every customer. The plugin has its own attempt limits.
- Those limits use the visitor's address from `x-real-ip` or the last `x-forwarded-for` entry. Check that your
  host sets one of these and that visitors can't reach the Next.js server directly.
- Make sure your host and any caching service don't cache `/wp-json/ces-wholesale/`.
- The form doesn't ask for bank details, ID, directors' home addresses or supplier references. Before launch, add
  a privacy notice and decide how long to keep applications. **They aren't deleted automatically.** Deleting an
  application doesn't delete the customer's account or orders.
- The form doesn't include trade terms. If the shop has its own, add them and record which version each
  customer accepts.

Tested with WooCommerce on a temporary local site: applications, approval, passwords, login, removing access,
prices and orders. **Emails, Stripe payments and the live server still need testing.** Ask the shop's accountant to
check the VAT on discounted orders.

## Combo offers

Staff can run mix-and-match offers on chosen products, such as **any 3 for £5** (with a better price for more,
such as any 5 for £8) or **buy 2, get 1 free**. Customers can mix any products in the same offer.

**Set up**

1. Copy `wordpress/clacton-combos.php` to `wp-content/mu-plugins/`. It uses the settings from
   `headless-revalidate.php` to refresh the website, so install that too.
2. In WooCommerce > **Combo offers**, add an offer: give it a name (shown on the website), choose the deal, then
   pick products or whole categories. First and last days are optional. Publish it to put it on the website, or
   switch it to Draft to pause it.

**How it works**

- Products in an offer show its price on their cards and product page. Each offer has its own section on the Offers
  page, which the basket links to.
- The basket groups items in the way that saves the customer the most, never charges more than the normal prices,
  and says what to add for the next saving, such as "Add 1 more to get 3 for £5".
- Checkout fetches the offers from WordPress again and works out the prices itself. If the total has changed, the
  customer sees the new one before they can order. If WordPress can't be reached, the order isn't placed.
- WooCommerce orders show the offer price on each item, with an "Offer" note, and the total saving in the
  `_ces_combo_savings` field. Stripe shows the same prices.
- A product can be in one offer at a time. If it's in more than one, the oldest offer is used.
- Products in an offer don't get wholesale bulk discounts as well.
- Saving an offer updates the website within seconds. Offers that start or end on a date can take up to an hour to
  appear or disappear, but checkout always uses the right ones.
- The offers only apply to orders placed on the website, because WooCommerce's own basket isn't used.
- Without WordPress, two sample offers (snack packets and pickles) show while running `npm run dev`, from
  `src/data/combos-sample.json`. They never show on the live site.

The plugin hasn't been tested on a WordPress site yet. Try it on a staging copy before launch.

## Before launch (TODO)

- Set the real wholesale rates, quantities and eligible products in WordPress, then test a full application and order
- **Confirm the food bank details** on the Contact page (`FOOD_BANK` in `src/app/contact/page.tsx`): who receives
  the donations, what they accept, and how donations are arranged. Don't name a food bank without its permission.
- **Fix category links before importing products.** WooCommerce creates different links from the ones this site
  uses for five categories: Kitchen & Appliances (`kitchen-appliances`, not `kitchenware`), Breakfast & Ready Mixes,
  Pantry Staples, Frozen Foods, and Household & Personal Care. The Kitchen menu link and home page section won't
  work until this is fixed. The `category-*` banners and `tile-*` pictures use these links in their names too, so
  update them at the same time.
- Confirm shoe sizes, especially Kasilas 303 and Stylo 2006, where the sheet and flyers disagree.
  Stock is currently held for each style, not each size.
- Confirm the Preethi mixer's exact model, voltage, plug and UK compliance
- Confirm the Pigeon InstaMini's exact model and price. The sheet lists a price of £26.80 and VAT of £5.80, which
  don't match a VAT-inclusive price at 20%. The product page currently says the price includes 20% VAT.
- Confirm the rules for the "2 + 1" offer packs. To have the basket apply them, set them up as combo offers.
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
src/lib/wholesale.ts     bulk price calculation (contains no rates)
src/lib/wholesale-server.ts  wholesale login and the private connection to WordPress
src/lib/combos.ts        combo offer pricing for the basket and checkout
src/lib/combos-server.ts loads combo offers from WordPress
src/lib/checkout.ts      shared Zod schema, totals, delivery rules
src/components/          layout, product, cart, combos, shop, home sections
scripts/import-csv.mjs   raw CSV to catalog.json + WooCommerce import CSV
wordpress/               WooCommerce import file + mu-plugins (storefront bridge, wholesale, combo offers)
```
