# Image sources

On 30 November 2026, the project team said they have permission to use the brands' images. Keep each brand's
written permission on file. **Check that it covers the Flipkart photo below**, which came from a marketplace
listing, not the brand. The Sreeram Micro product page now uses the shop's own photo, but the kitchen banners still
use the Flipkart one. Brand images should only be used for genuine products the shop sells.

## Supplied by the shop

| Files | Source |
| --- | --- |
| `public/products/footwear-*.webp` (18 styles) | The shop's footwear flyers, with the backgrounds, prices and size marks removed. Each was matched to the sheet by brand, style number and colour. |
| `public/brands/nexo.webp`, `kasilas.webp`, `helixo.webp`, `ebaxo.webp` | Logos cropped from the same flyers (backgrounds removed from Nexo and Helixo) |
| `public/products/cm-plum-cake`, `bakemill-plum-cake`, `thekkans-halwa-black`, `thekkans-laddu`, `haldirams-rasgulla`, `haldirams-gulab-jamun`, `trs-cashew`, `ginni-almonds` | The shop's own photos from its previous store.link site (December 2026). The two plum cakes were cut out of their backgrounds, and the cut-outs are in `banners/products/` too. **The Bakemill photo is cropped from a phone screenshot of another trader's page (angeltraders.store.link), so it's small. Replace it with a photo of the shop's own box.** The halwa and laddu packs have a "Special £2.69" sticker printed on them, so their product pages say the printed price may differ. |
| `banners/products/ajmi-rich-plum-cake.webp`, `ajmi-dates-cashew-cake.webp`, `public/products/ajmi-rich-plum-cake.webp` | Ajmi's own Christmas posters, supplied by the shop on 5 December 2026 (`ASSETS/cake (1).jpeg` and `cake (3).jpeg`). The tins and cakes were cut out of their backgrounds, and Ajmi's poster wording isn't used. The shop's product list doesn't include Ajmi cakes yet, so add them before the banners run. |
| `banners/art/santa.webp` | An original Santa made with Figma's image generator on 5 December 2026, for this project, with its background removed. The shop's sample pictures were used as a guide to the style only. Check Figma's terms for AI-generated images before launch. |
| `public/products/shop/*` (25 photos) | The shop's own photos from its previous store.link site (December 2026), used on the product pages for packs where they show the pack the shop sells. Each is resized and saved as WebP, and the sultana photo is cropped to remove a box in the background. The Aashirvaad photo shows the 10kg pack, the moong photo shows one pack and the idli cooker photo shows the 6-plate box, so those products say so. The Parle-G pack has a "Special price £1.99" sticker, which matches the shop's price. The Sreeram boxes show Indian MRP labels. |
| `public/products/all/*` (about 660 photos) | The shop's own photos from its previous store.link website, saved by `npm run photos` on 3 December 2026 and named after each product. Every product without hand-checked details uses its photo from here. The footwear photos are the shop's studio shots. Two photos couldn't be downloaded (Kayal meenchatti and STL compartment plates). |
| `banners/products/fw-*`, `preethi-prime`, `kitchen-essentials-cooker`, `nolta-biryani-pot`, `kayal-unniyappam`, `mother-bird-mango`, `mallus-coconut-oil` | Cut out from the shop's photos above for the banners. The cooker and biryani pot are shown in their boxes. |
| `banners/products/mothers-chapathi`, `trs-red-lentils`, `natco-chickpeas`, `peepal-urid`, `maggi-coconut-milk`, `trs-cashew` | Cut out from the shop's photos of those packs above, with rounded corners |
| `banners/reference/*` | The shop's own printed posters, supplied on 4 December 2026 as the model for the banner style. They aren't shown on the website. |
| `public/brand/*` | The shop's logo. `clacton-logo.png` is the full logo with its background removed. `clacton-horse.png` is the whole horse from the same artwork. The browser icon uses it too. |

## Pack and product photos (`public/products/`)

Many product pages now use the shop's own photos from `public/products/shop/` instead. The files below are still
used for the other products, and for the banners and category pictures.

| Files | Source | Check |
| --- | --- | --- |
| `ajmi-puttu`, `ajmi-pathiri`, `ajmi-fish-pickle` | ajmifoods.com | Pack sizes match |
| `ajmi-chilli` | ajmifoods.com | Shows 100g. The product is 200g. |
| `ajmi-atta`, `ajmi-prawn-pickle` | ajmifoods.com | Pack sizes match |
| `palat-coconut-oil` | palatfoods.com | The photo is for the 2L size. The product is 1L. Small original. |
| `khanum-ghee-1kg` | sopinternational.com | Pure Butter Ghee 1kg, which matches |
| `heera-ragi`, `heera-almonds` | Heera's June 2025 catalogue | Pack sizes may differ. Small originals, enlarged. |
| `sreeram-puttu-kudam`, `sreeram-idli-cooker` | prideagencies.co.uk (a UK distributor of these products) | **Check that your permission covers the distributor's photos.** The same idli cooker photo is used for the 4-plate and 6-plate models. |
| `pigeon-idiyappam` | stovekraft.com (Pigeon's manufacturer) | Shows "Noodle Maker (Idiyappam)". **Check it's the same model as the shop's "InstaMini".** |
| `palat-appam`, `palat-lemon-pickle` | palatfoods.com | Pack sizes match. Small originals. |
| `pavizham-matta` | pavizhamrice.com | Shows 10kg, which matches. Small original. |
| `khanum-ghee` | sopinternational.com (the brand's UK importer) | Pure Butter Ghee 2kg, which matches |
| `heera-pepper`, `heera-sultana`, `heera-moong` | Heera's June 2025 catalogue (P&B Foods, heerafoods.com) | Pack sizes may differ. Small originals, enlarged. |
| `aashirvaad-atta` | aashirvaad.com | Shudh Chakki Atta. Check it matches the pack in the shop. |
| `periyar-long`, `periyar-unda` | periyarrice.com | Shows 5kg. The products are 10kg. |
| `brahmins-*` | brahminsfoods.com | Pack designs and sizes may differ. Its `/product/` page redirected to spam when checked, so don't link to it. |
| `tilda-pure` | tilda.com (India site) | Shows 1kg. The product is 10kg. |
| `tilda-easy-cook` | tilda.com (UK site) | Easy Cook Long Grain 10kg, which matches. White background removed. |
| `ajmi-kaima` | ajmifoods.com | Kaima (Jeerakasala) Rice. Shows 2kg. The product is 20kg. |
| `ajmi-matta` | ajmifoods.com | Matta Vadi Rice. Shows 5kg. The product is 10kg. |
| `badshah-basmati` | veetee.com (Veetee Rice Ltd, Badshah's UK owner) | Basmati 10kg. The shop confirmed on 2 December 2026 that its Badshah rice is Veetee's. |
| `parle-g` | parleproducts.com | Low resolution. Its site rules don't allow automated access to its image folders, so ask Parle for a larger file. |
| `preethi-popular` | shop.preethi.in | Check the model and colour |
| `sreeram-micro` | **Flipkart marketplace listing** | **Replace it with a photo from Sreeram or the shop.** Sreeram's website only shows a "Launching Soon" page. |

## Brand logos (`public/brands/`)

Periyar, Pavizham (tagline cropped off), Brahmins, Ajmi, Palat, Heera, Tilda, Parle, Preethi and Haldiram's are
from the brands' own websites. Khanum is from its UK importer. Stylo is from stylogroupindia.com, the address on
its flyer. The Aashirvaad logo has white lettering, so it sits on a red background. Haldiram's isn't shown at the
moment because none of its products are online.

Sreeram, TRS and Mallu's Choice are shown as text because no official logo was found.

## Fish and meat

| Use | Source | Licence |
| --- | --- | --- |
| `public/photos/mackerel.webp` | [Fumikas Sagisavas, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Frozen_fresh_mackerel.jpg) | CC0 |
| `public/photos/sardines.webp` (Indian oil sardine) | [Sannidhishetty, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Indian_oil_sardine_(Sardinella_longiceps).jpg) | CC0 |
| `public/photos/tuna.webp` | [Unsplash](https://unsplash.com/photos/chef-preparing-fresh-tuna-steaks-on-a-wooden-board-WF4NYEkN8HQ) | Unsplash License |
| `public/photos/prawns.webp` | Unsplash, `photo-1578069744397-2f3942a02a7b` | Check the licence on its Unsplash page |
| `public/photos/beef.webp` (diced beef, cropped) | ["Raw meat cutting board", rawpixel](https://www.rawpixel.com/image/6037435/photo-image-public-domain-food-free) | CC0 |

No photo is used for buffalo, wild boar or mutton yet, because the free photos found showed a different meat.

## Pulses and pantry

These are loose-food photos, not pack photos. The Pulses & Dals and Pantry Staples pictures use them so they don't
show only Heera packs. All are CC0 from Wikimedia Commons, so no credit is needed. Each file is cropped and resized.

| Use | Source |
| --- | --- |
| `public/photos/red-lentils.webp` | [Red lentils (1).jpg, Fumikas Sagisavas](https://commons.wikimedia.org/wiki/File:Red_lentils_(1).jpg) |
| `public/photos/chickpeas.webp` | [Chickpeas🫘.jpg, Fumikas Sagisavas](https://commons.wikimedia.org/wiki/File:Chickpeas%F0%9F%AB%98.jpg) |
| `public/photos/toor-dal.webp` (split pigeon peas) | [Split pigeon peas.jpg, BaluBFA12](https://commons.wikimedia.org/wiki/File:Split_pigeon_peas.jpg) |
| `public/photos/mung-beans.webp` | [Mung beans (dried marketed).jpg, David E Mead](https://commons.wikimedia.org/wiki/File:Mung_beans_(dried_marketed).jpg) |
| `public/photos/cashews.webp` | [CASHEW NUTS.jpg, Ranjithkumar Murugesan](https://commons.wikimedia.org/wiki/File:CASHEW_NUTS.jpg) |
| `public/photos/raisins.webp` | [Raisins 04.jpg, Shams948](https://commons.wikimedia.org/wiki/File:Raisins_04.jpg). These are dark raisins. The shop's sultanas are golden. |
| `public/photos/cinnamon.webp` | [Cinnamon sticks (1).jpg, Fumikas Sagisavas](https://commons.wikimedia.org/wiki/File:Cinnamon_sticks_(1).jpg) |

## Older category images (`public/categories/`)

The site now uses the `tile-*` pictures described below. The `cutout-*` files are still used to make the banners
and pictures. They come from the same product photos.

## Banners and pictures (`public/banners/`)

The banners and category pictures are made in the poster style by `banners/poster.mjs`. Their background scenes
in `banners/scenes/` (kitchens, tables, Christmas settings, food and props) were made with Figma's image
generator on 4 December 2026, for this project. The scenes contain no products, brands or words. The real
product photos and all the words are placed on top, so no product label has been redrawn by AI. Check Figma's
terms for AI-generated images before launch.

The `feature-about` photo and `backdrop` are still made with `banners/studio.js`, without any AI images.

- **Products:** the product, fish and brand images listed above. The files in `banners/products/` are versions of
  those images with the background removed, and some have been enlarged. In the Sreeram Micro photo, the pale
  shadow around the base was removed too. The two Ajmi pickles and the Ajmi chilli powder use larger versions of
  the same ajmifoods.com photos. **The permission checks above apply to these pictures too, including the Flipkart
  and Pride Agencies photos.**
- **Rooms, tiles, worktops, fairy lights, stone blocks, light and shadows:** drawn in 3D for this project, without
  any stock photos or AI images.
- **Christmas tree, Santa, presents and snow:** drawn as vector art for this project in `banners/christmas.mjs`.
  No clip art, stock images or AI images were used.

## Other photos

The remaining photos come from Unsplash. Check each photo's licence before launch. TRS lentils, Pavizham banana
chips and Mallu's Choice coconut oil now use the shop's own photos, so no product page uses a stock photo instead
of its pack.

## Not used

- Watermarked photos. None of the new images has a watermark, so no replacements needed to be made.
- Photos from other grocery shops
- IndiaMART, because its site rules block Anthropic's crawler
- New images from haldirams.com, because its site rules block Anthropic's crawlers

## Replacing an image

1. Add the new file to `public/products/`. Put photos that should fill the whole square in `public/photos/`.
2. Update `image` in `src/data/showcase.json`. If the photo shows the exact pack, remove `note`.
3. Run `npm run import:csv`.

Once WooCommerce is connected, upload these images to its media library. The import file leaves out images
stored in this project.
