# Image sources

On 30 November 2026, the project team said they have permission to use the brands' images. Keep each brand's
written permission on file. **Check that it covers the Flipkart photo below**, which came from a marketplace
listing, not the brand. Brand images should only be used for genuine products the shop sells.

## Supplied by the shop

| Files | Source |
| --- | --- |
| `public/products/footwear-*.webp` (18 styles) | The shop's footwear flyers, with the backgrounds, prices and size marks removed. Each was matched to the sheet by brand, style number and colour. |
| `public/brands/nexo.webp`, `kasilas.webp`, `helixo.webp`, `ebaxo.webp` | Logos cropped from the same flyers (backgrounds removed from Nexo and Helixo) |
| `public/brand/*` | The shop's logo. `clacton-logo.png` is the full logo with its background removed. `clacton-horse.png` is the whole horse from the same artwork. The browser icon uses it too. |

## Pack and product photos (`public/products/`)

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
| `parle-g` | parleproducts.com | Low resolution. Its site rules don't allow automated access to its image folders, so ask Parle for a larger file. |
| `preethi-popular` | shop.preethi.in | Check the model and colour |
| `sreeram-micro` | **Flipkart marketplace listing** | **Replace it with a photo from Sreeram or the shop.** Sreeram's website only shows a "Launching Soon" page. |

## Brand logos (`public/brands/`)

Periyar, Pavizham (tagline cropped off), Brahmins, Ajmi, Palat, Heera, Tilda, Parle, Preethi and Haldiram's are
from the brands' own websites. Khanum is from its UK importer. Stylo is from stylogroupindia.com, the address on
its flyer. The Aashirvaad logo has white lettering, so it sits on a red background. Haldiram's isn't shown at the
moment because none of its products are online.

Sreeram, TRS and Mallu's Choice are shown as text because no official logo was found.

## Fish and seafood

| Use | Source | Licence |
| --- | --- | --- |
| `public/photos/mackerel.webp` | [Fumikas Sagisavas, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Frozen_fresh_mackerel.jpg) | CC0 |
| `public/photos/sardines.webp` (Indian oil sardine) | [Sannidhishetty, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Indian_oil_sardine_(Sardinella_longiceps).jpg) | CC0 |
| `public/photos/tuna.webp` | [Unsplash](https://unsplash.com/photos/chef-preparing-fresh-tuna-steaks-on-a-wooden-board-WF4NYEkN8HQ) | Unsplash License |
| `public/photos/prawns.webp` | Unsplash, `photo-1578069744397-2f3942a02a7b` | Check the licence on its Unsplash page |

## Older category images (`public/categories/`)

The site now uses the `tile-*` pictures described below. The `cutout-*` files are still used to make the banners
and pictures. They come from the same product photos.

## Banners and pictures (`public/banners/`)

The banners, category pictures and large photos were made for this project using `banners/designs.json` and
`banners/studio.js`. No AI image generator was used, so the product labels haven't been redrawn.

- **Products:** the product, fish and brand images listed above. The files in `banners/products/` are versions of
  those images with the background removed, and some have been enlarged. In the Sreeram Micro photo, the pale
  shadow around the base was removed too. The two Ajmi pickles and the Ajmi chilli powder use larger versions of
  the same ajmifoods.com photos. **The permission checks above apply to these pictures too, including the Flipkart
  and Pride Agencies photos.**
- **Rooms, stone blocks, light and shadows:** drawn in 3D for this project, without any stock photos.

## Other photos

The remaining photos come from Unsplash. Check each photo's licence before
launch. TRS lentils, Pavizham banana chips and Mallu's Choice coconut oil still use stock photos because no
official pack photo was found. Their product pages say the photo doesn't show the pack.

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
