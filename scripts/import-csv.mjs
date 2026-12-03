#!/usr/bin/env node
/**
 * Converts the store's raw product export (store.link CSV) into:
 *   1. src/data/catalog.json            – local catalogue used when WordPress is not connected
 *   2. wordpress/woocommerce-products.csv – ready for WooCommerce › Products › Import
 *
 * Usage:  npm run import:csv -- "../ASSETS/Clacton Essex Store's - store.link - Products.csv"
 *
 * The raw export is messy (shouting caps, "$$$$ WALLET SAVER $$$$", expiry notes in names,
 * ~130 spellings of ~15 categories). Everything below normalises that into clean data.
 */
import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The product list from the shop's store.link website (with photo links) is used when it's there, otherwise the older
// sheet export.
const WEBSITE_LIST = path.join(ROOT, "..", "ASSETS", "Clacton Essex Store's - website products.csv");
const input =
  process.argv[2] ??
  (fs.existsSync(WEBSITE_LIST) ? WEBSITE_LIST : path.join(ROOT, "..", "ASSETS", "Clacton Essex Store's - store.link - Products.csv"));

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", f), "utf8"));
const BRANDS = readJson("brands.json").map((b) => ({ ...b, re: new RegExp(b.match, "i") }));
/** Hand-checked names, descriptions and photos for the products on show. */
const CURATED = Object.fromEntries(readJson("showcase.json").map((p) => [p.slug, p]));

const raw = fs.readFileSync(input, "utf8").replace(/^﻿/, "");
const { data: rows } = Papa.parse(raw, { header: true, skipEmptyLines: true });

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */
export const CATEGORIES = [
  { slug: "rice", name: "Rice", description: "Everyday grains and special-occasion rice, from family-size sacks to smaller packs." },
  { slug: "atta-flours", name: "Atta & Flours", description: "Flours for breads, batters and baking, fine to coarse." },
  { slug: "daily-fresh", name: "Daily Fresh", description: "Chapathis, batters and chilled fish for the week ahead." },
  { slug: "breakfast", name: "Breakfast & Ready Mixes", description: "Ready mixes and flours that make the morning easy." },
  { slug: "spices-masalas", name: "Spices & Masalas", description: "Whole spices, ground powders and blends for every dish." },
  { slug: "pulses-dals", name: "Pulses & Dals", description: "Lentils, beans and peas for hearty, everyday cooking." },
  { slug: "snacks-sweets", name: "Snacks & Sweets", description: "Something for every craving, sweet or savoury." },
  { slug: "pickles", name: "Pickles", description: "Tangy, spicy and full of flavour, ready to serve." },
  { slug: "oil-ghee", name: "Oil & Ghee", description: "Oils and ghee for frying, tempering and finishing." },
  { slug: "pantry", name: "Pantry Staples", description: "Store-cupboard essentials to keep the kitchen stocked." },
  { slug: "fresh-vegetables", name: "Fresh Vegetables", description: "A small, changing selection. Ask us what's in today." },
  { slug: "fish-meat", name: "Fish & Meat", description: "Chilled and frozen fish, seafood and meat for the week's cooking." },
  { slug: "frozen", name: "Frozen Foods", description: "Freezer favourites, from flatbreads to ready meals." },
  { slug: "kitchenware", name: "Kitchen & Appliances", description: "Cookers, pots, pans and appliances for everyday cooking." },
  { slug: "household", name: "Household & Personal Care", description: "Personal care and everyday essentials for the home." },
  { slug: "footwear", name: "Footwear", description: "Comfortable sandals and everyday shoes in styles to suit every step." },
];

const DIRECT = {
  rice: "rice", "biriyani rice": "rice", "biryani rice": "rice", "matta rice": "rice", "kaima rice": "rice",
  "raw rice": "rice", "biriyani mandi rice": "rice", "break fast rice": "rice",
  atta: "atta-flours", flour: "atta-flours", "whole wheat": "atta-flours",
  breakfast: "breakfast", "break fast": "breakfast", "payasam mix": "breakfast", "payasam and others": "breakfast",
  "fresh chapathi": "breakfast", "greated cocunut": "pantry",
  snacks: "snacks-sweets", "sweet snack": "snacks-sweets", buscuits: "snacks-sweets", biscuits: "snacks-sweets",
  "plum cakes": "snacks-sweets",
  pickle: "pickles", pickles: "pickles", pickes: "pickles",
  "oil & ghee": "oil-ghee", "oil and ghee": "oil-ghee", ghee: "oil-ghee", "butter ghee": "oil-ghee",
  "whole pulses": "pulses-dals", "pulses and dal": "pulses-dals", pulses: "pulses-dals",
  "dry fruits": "pantry", "milk powder": "pantry", water: "pantry", "soft drinks": "pantry", "dry food": "pantry",
  "fresh vegitables": "fresh-vegetables",
  "chiller fresh fish": "fish-meat", "fish fresh frozen": "fish-meat", fish: "fish-meat",
  "sea food": "fish-meat", "sea food dry": "fish-meat", "fresh frozen meat": "fish-meat",
  "frozen food": "frozen", frozenfood: "frozen", "frozen curry": "frozen", "frozen vegitables": "frozen",
  "vegitable curry": "frozen",
  "kitchen vessels": "kitchenware", "kitchen vesesls": "kitchenware", cookware: "kitchenware",
  "pooja vessels": "kitchenware", "dispossible plates": "kitchenware", "paper leaf": "kitchenware",
  "kitchen essential": "kitchenware",
  "house hold": "household", "health and beauty": "household", "health & beauty": "household", herbal: "household",
};

// Raw categories that are too vague – infer from the product name, then fall back.
const VAGUE_FALLBACK = {
  groceries: "pantry", grocery: "pantry", grocceries: "pantry",
  "daily essentials": "household", "daily essential": "household", "daily eseentials": "household",
  "daily esentials": "household", dailyessentials: "household", "home essentials": "household",
  "wallet saver": "pantry", "spl offer": "pantry", "combo offer": "snacks-sweets", "bundle offers": "kitchenware",
  "winter price cut": "pantry", "": "kitchenware",
};

const KEYWORDS = [
  ["footwear", /foot\s*wear/i],
  ["fish-meat", /\b(beef|mutton|wild bore|wild boar|buffalo boneless|fish|prawns?|mackerel|mackrayil|sardine|pearlspot|karimeen|squid|crab|seer|ayala|mathi|nethili|anchov|tuna|pomfret)\b/i],
  ["pickles", /pickle/i],
  ["frozen", /frozen|pulp/i],
  ["breakfast", /dosa|idl[iy]|puttu|appam|idiyappam|porotta|parotta|chapat|noodles|oats|corn ?flakes|rice flake|\baval\b|avil|chirava|semi[ay]|vermicelli|upma|payasam|kappa|cassava|tapp?ioca/i],
  ["atta-flours", /\batta\b|flour|maida|\brava\b|sooji|semolina|besan/i],
  ["rice", /\brice\b|basmat|matta|massori|masoori|jeerakasala|kaima/i],
  ["oil-ghee", /\bghee\b|sunflower oil|coconut oil|gingelly|sesame oil|mustard oil/i],
  ["pulses-dals", /\bdh?al\b|moong|\bmung\b|urid|urad|chana|chick ?peas|toor|masoor|lentil|rajma|green peas|cow ?peas?|kadala|payar/i],
  ["pantry", /milk powder|sugar|\bsalt\b|coconut|jaggery|\btea\b|coffee|water|drink|juice|honey|soya/i],
  ["spices-masalas", /masala|chil+[iy]|turmeric|corr?i[ae]nder|cum+in|jeera|mustard|pepper|cardamom|clove|cinnamon|fenugreek|methi|asafo|asafe|hing|food colou?r|essen[cs]e|seeds/i],
  ["snacks-sweets", /chips|mixture|murukk|biscuit|cookie|halwa|cake|sweet|ladoo|pakkavada|karaseva|ghattiya|banana fry|pappad|papad|chakli|rusk/i],
  ["household", /soap|comb\b|shampoo|hair|murivenna|lamp|wick|thiri|lice|fly glue|detergent|clean|tissue|blanket|chandrika|agarbat|incense|camphor/i],
  ["kitchenware", /\bss\b|steel|plate|pot\b|kadai|knife|basin|spoon|mug|glass|\blid\b|chatt[yi]|uru(l|ly)i?|hundi|vati|tray|bowl|cups?\b|stra?ws|foil|cass?e?rol|\bpan\b|tawa|idikallu|stone|cooker|scissors|vessel|flask|container|nilavilakku|brass|chopper|peg+/i],
];

const SHOE_COLOURS = { Pnk: "Pink", Wht: "White", Pch: "Peach", Grp: "Grape", Blk: "Black", Brn: "Brown", Gry: "Grey" };
/** "Footwear Nexo 1819 Grape XL 10 x 12" becomes "Nexo 1819, Grape". */
function tidyFootwear(name) {
  const m = name.match(/^Footwear\s+([A-Za-z]+)\s+(\d+)\s*(.*)$/);
  if (!m) return name;
  const colour = m[3]
    .replace(/\b(XL|XXL)\b/g, "")
    .replace(/\b\d+\s*x\s*\d+\b/g, "")
    .replace(/\b[A-Z][a-z]{2}\b/g, (w) => SHOE_COLOURS[w] ?? w)
    .replace(/\s+/g, " ")
    .trim();
  return colour ? `${m[1]} ${m[2]}, ${colour}` : `${m[1]} ${m[2]}`;
}

/** Fresh chapathis, batters and chilled fish, also listed under Daily Fresh. */
function isDailyFresh(rawCat, name) {
  const key = rawCat.toLowerCase().replace(/\s+/g, " ").trim();
  return key === "fresh chapathi" || key === "chiller fresh fish" || /\bbatter\b/i.test(name) || /fresh.*chapat/i.test(name);
}

function resolveCategory(rawCat, name) {
  const key = rawCat.toLowerCase().replace(/[^a-z& ]/g, " ").replace(/\s+/g, " ").trim();
  if (/^(ladies|gents|gen|men)\b/.test(key)) return "footwear";
  if (/masal|spice/.test(key)) return "spices-masalas";
  if (DIRECT[key]) return DIRECT[key];
  for (const [slug, re] of KEYWORDS) if (re.test(name)) return slug;
  return VAGUE_FALLBACK[key] ?? "pantry";
}

/* ------------------------------------------------------------------ */
/* Name cleaning                                                       */
/* ------------------------------------------------------------------ */
const MONTHS = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
const KEEP_UPPER = new Set(["NC", "BR", "KW", "GN", "PW", "MD", "TRS", "MHD", "KTC", "MB", "TT", "STL", "KTC", "MTR", "SPL", "XL", "XXL", "IND", "T&L"]);
const COLOURS = { GRP: "Grape", BGE: "Beige", BLK: "Black", BRN: "Brown", TAN: "Tan", PGRP: "Purple Grape", GRY: "Grey", BLU: "Blue", CRM: "Cream" };

function normUnit(s) {
  return s
    .replace(/(\d)\s*(kgs?|kilo)\b/gi, "$1kg")
    .replace(/(\d)\s*(gms?|grams?|g)\b\.?/gi, "$1g")
    .replace(/(\d)\s*(ltrs?|litres?|liters?|l)\b/gi, "$1L")
    .replace(/(\d)\s*ml\b/gi, "$1ml")
    .replace(/(\d)\s*(nos|pcs|pieces)\b/gi, "$1 pcs")
    .replace(/(\d)\s*cm\b/gi, "$1cm");
}

function titleCase(word) {
  if (KEEP_UPPER.has(word)) return word;
  if (/^#?\d/.test(word)) return word; // sizes, numbers
  if (/^[A-Z][A-Z'&]{2,}$/.test(word)) return word[0] + word.slice(1).toLowerCase();
  if (/^[a-z]/.test(word) && word.length > 3) return word[0].toUpperCase() + word.slice(1);
  return word;
}

function cleanName(original) {
  let s = ` ${original} `;
  const flags = { walletSaver: false, priceCutter: false, specialOffer: false, combo: false, vatIncluded: false };
  let bestBefore = null;
  let refPrice = null;
  let offerText = null;
  let sizes = null;

  if (/w?v?allet\s*savers?/i.test(s)) flags.walletSaver = true;
  if (/price\s*cutter/i.test(s)) flags.priceCutter = true;
  if (/spl\s*offers?|special\s*offer/i.test(s)) flags.specialOffer = true;
  if (/combo\s*offers?/i.test(s)) flags.combo = true;
  if (/20\s*%\s*(vat|tax)|vat\s*included/i.test(s)) flags.vatIncluded = true;

  // Footwear size list "( 5/36 , 6/37 ... )"
  const sz = s.match(/\(\s*(\d+\/\d+\s*(,\s*\d+\/\d+\s*)+)\)/);
  if (sz) {
    sizes = sz[1].split(",").map((x) => `Size ${x.trim().replace("/", " (EU ")})`);
    s = s.replace(sz[0], " ");
  }

  // Multibuy "2 + 1", "4 + 1 @ 4.20"
  const multi = s.match(/(\d+)\s*\+\s*(\d+)\s*(?:special offer)?[^@]*?(?:@\s*£?\s*(\d+(?:\.\d+)?))?/i);
  if (multi && (flags.combo || /special offer|offer/i.test(s))) {
    // The sheet does not say whether the price covers one pack or the whole bundle, so never promise "free".
    offerText = `${multi[1]} + ${multi[2]} offer pack${multi[3] ? `, £${Number(multi[3]).toFixed(2)}` : ""}`;
  }

  // Expiry / best-before notes
  const exp =
    s.match(new RegExp(`(?:expairy|expiry|\\bex)\\W*((?:${MONTHS})\\w*\\s*\\d{2}(?:\\s*/\\s*(?:${MONTHS})\\w*\\s*\\d{2})?|\\d{2}\\s*/\\s*\\d{2})`, "i")) ||
    s.match(new RegExp(`((?:${MONTHS})\\w*\\s*\\d{2})\\s*expairy`, "i"));
  const exp2 = !exp && s.match(new RegExp(`\\(\\s*(?:ex|exp)\\.?\\s*([\\d/]+)\\s*\\)|\\b((?:${MONTHS})\\w*)\\s*expairy`, "i"));
  if (exp) bestBefore = exp[1].replace(/\s+/g, " ").toUpperCase();
  else if (exp2) bestBefore = (exp2[1] ?? exp2[2]).toUpperCase();

  // Reference price "@ 9.45", "@7.99", "£ 2.99", "PM 12.50p", trailing "3.99"
  const ref =
    s.match(/@\s*£?\s*(\d+(?:\.\d+)?)/) ||
    s.match(/£\s*(\d+(?:\.\d+)?)/) ||
    s.match(/\$\s*(\d+\.\d{2})\s*$/) ||
    s.match(/[a-z)]\s+(\d+\.\d{2})(?=\s*(?:\(|\*|\$|w?v?allet|$))/i);
  if (ref && !offerText) refPrice = Number(ref[1]);

  s = s
    .replace(/\b5\s*X\s*9\b|\b6\s*X\s*10\b/gi, " ")
    .replace(new RegExp(`\\(\\s*(?:ex|exp)\\.?\\s*[\\d/]+\\s*\\)|\\b(?:${MONTHS})\\w*\\s*expairy`, "gi"), " ")
    .replace(/([a-z)])\s+\d+\.\d{2}(?=\s*(?:\(|\*|\$|w?v?allet|$))/gi, "$1 ")
    .replace(/\s[x×]\s*1\b(?![\d.])/gi, " ")
    .replace(/\(\s*(?:inc\w*\.?\s*)?20\s*%\s*(?:vat|tax)(?:\s*inc\w*)?\s*\)/gi, " ")
    .replace(/(?:inc\w*\.?\s*)?20\s*%\s*(?:vat|tax)(?:\s*inc\w*)?/gi, " ")
    .replace(/vat\s*included/gi, " ")
    .replace(/\(\s*expairy[^)]*\)/gi, " ")
    .replace(new RegExp(`(?:\\.{2,}|\\s)\\s*(?:(?:${MONTHS})\\w*\\s*\\d{2})\\s*expairy`, "gi"), " ")
    .replace(new RegExp(`(?:expairy|expiry)\\W*(?:(?:${MONTHS})\\w*\\s*\\d{2}|\\d{2}\\s*/\\s*\\d{2})`, "gi"), " ")
    .replace(new RegExp(`\\.ex\\s*(?:${MONTHS})\\w*\\s*\\d{2}`, "gi"), " ")
    .replace(/w?v?allet\s*savers?/gi, " ")
    .replace(/price\s*cutter/gi, " ")
    .replace(/\b(x{3,}|y{3,})\b/gi, " ")
    .replace(/\btoofan\s+prices?\b/gi, " ")
    .replace(/spl\s*offers?|special\s*offers?|combo\s*offers?/gi, " ")
    .replace(/\d+\s*\+\s*\d+(\s*free)?/g, " ")
    .replace(/@\s*£?\s*\d+(?:\.\d+)?p?/g, " ")
    .replace(/£\s*\d+(?:\.\d+)?/g, " ")
    .replace(/\bPM\s*\d+(?:\.\d+)?p/gi, " ")
    .replace(/\$+\s*\d+(?:\.\d+)?\s*$/g, " ")
    .replace(/\(\s*\d+\s*hour\s*\)/gi, " ")
    .replace(/[$*!>]+/g, " ")
    .replace(/\bx{3,}\b/gi, " ")
    .replace(/\.{2,}/g, " ")
    .replace(/\bany\b/gi, "")
    .replace(/\b(\d+(?:\.\d+)?)\s*X\s*(\d+)\b/g, "$1 x $2")
    .replace(/\bFOOT\s*WEAR\b/gi, "Footwear")
    .replace(/\b5X9\b/g, " ")
    .replace(/\bSPL\b/g, " ")
    .replace(/\bPKT\s*(\d)/gi, "Pkt $1")
    .replace(/^\s*SS\s+/i, " Stainless Steel ")
    .replace(/\(\s*\)/g, " ")
    .replace(/\(\s*[x×]?\s*1\s*\)/gi, " ")
    .replace(/\s*\*\s*1\s*$/g, " ");

  s = normUnit(s);
  s = s.replace(/\((\d+(?:\.\d+)?(?:g|kg|ml|L))\s+\d+\)/g, "$1");
  s = s.replace(/\b(GRP|BGE|BLK|BRN|PGRP|GRY|BLU|CRM)\b/g, (m) => COLOURS[m] ?? m);
  s = s.replace(/\s+/g, " ").replace(/\s+([,)])/g, "$1").replace(/\(\s+/g, "(").trim();
  s = s.replace(/^[\s,.\-–]+|[\s,.\-–(]+$/g, "");
  s = s.split(" ").map(titleCase).join(" ");
  s = s.replace(/\bX\b/g, "x").replace(/\s+/g, " ").trim();
  // Drop immediately repeated tokens ("10kg 10kg")
  s = s.split(" ").filter((w, i, a) => i === 0 || w.toLowerCase() !== a[i - 1].toLowerCase()).join(" ");

  return { name: s, flags, bestBefore, refPrice, offerText, sizes };
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const money = (v) => {
  const n = Number(String(v ?? "").replace(/[£,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
};

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
const products = [];
const slugs = new Set();
const skipped = { hidden: 0, noPrice: 0, notSold: 0 };
// In the product sheet, but the shop has asked for these not to be sold online.
const NOT_SOLD = new Set(["fresh-vegetables"]);

rows.forEach((r, i) => {
  const rawName = (r.Name ?? "").trim();
  if (!rawName) return;
  const availability = (r.Availability ?? "").trim().toLowerCase();
  if (availability === "hide") return void skipped.hidden++;

  let price = money(r.Price);
  if (!price) return void skipped.noPrice++;

  const cleaned = cleanName(rawName);
  const discounted = money(r["Discounted Price"]);
  let regularPrice = null;
  if (discounted && discounted < price) {
    regularPrice = price;
    price = discounted;
  } else if (cleaned.refPrice && cleaned.refPrice > price && cleaned.refPrice < price * 3) {
    regularPrice = cleaned.refPrice;
  }

  const stockRaw = String(r.Stock ?? "").trim();
  const stock = stockRaw === "" ? null : Math.max(0, parseInt(stockRaw, 10) || 0);
  const inStock = availability !== "out of stock" && stock !== 0;

  const sizeRaw = String(r.Weight ?? "").trim();
  const size = sizeRaw && !/^\d+$/.test(sizeRaw) ? normUnit(sizeRaw)
          .replace(/\s*[xX×]\s*1\b(?![\d.])/g, "")
          .replace(/(\d)\s*[xX×]\s*/g, "$1 x ")
          .replace(/\(\s*\d+\s*\+\s*\d+\s*\)/g, "")
          .replace(/\s+/g, " ")
          .trim()
      : null;

  let slug = slugify(cleaned.name) || `product-${i}`;
  let n = 2;
  while (slugs.has(slug)) slug = `${slugify(cleaned.name)}-${n++}`;
  slugs.add(slug);

  const category = resolveCategory(r.Category ?? "", rawName);
  const fresh = isDailyFresh(r.Category ?? "", rawName);
  if (NOT_SOLD.has(category)) return void skipped.notSold++;
  const badges = [];
  if (cleaned.flags.walletSaver) badges.push("wallet-saver");
  if (cleaned.flags.priceCutter) badges.push("price-cutter");
  if (cleaned.flags.specialOffer || cleaned.flags.combo || cleaned.offerText) badges.push("special-offer");

  const thumb = String(r.thumbnail ?? "").trim();
  // The shop's own photo, saved by `npm run photos` from the link in the sheet.
  const photo = `/products/all/${slug}.webp`;

  products.push({
    id: i + 1,
    sku: `CES-${String(i + 1).padStart(4, "0")}`,
    slug,
    name: tidyFootwear(cleaned.name.replace(/^(br|bramins|bhramins)\s+/i, "Brahmins ")),
    price,
    regularPrice,
    // Chapathis and batters live under Daily Fresh. Chilled fish stays under Fish & Meat too.
    categories: fresh ? (category === "fish-meat" ? ["fish-meat", "daily-fresh"] : ["daily-fresh"]) : [category],
    brand: BRANDS.find((b) => b.re.test(rawName))?.slug ?? null,
    image: fs.existsSync(path.join(ROOT, "public", photo)) ? photo : null,
    sourceImage: /^https?:\/\//.test(thumb) ? thumb : null,
    size,
    stock,
    inStock,
    badges,
    offerText: cleaned.offerText,
    bestBefore: cleaned.bestBefore,
    sizes: cleaned.sizes,
    vatIncluded: cleaned.flags.vatIncluded || Boolean(money(r.VAT)),
    featured: false,
  });
});

// Popular = best-stocked food lines (a reasonable proxy until real sales data lands in WooCommerce).
const FOOD = new Set(["rice", "atta-flours", "breakfast", "snacks-sweets", "spices-masalas", "pickles", "oil-ghee", "pulses-dals"]);
products
  .filter((p) => FOOD.has(p.categories[0]) && p.inStock && p.stock)
  .sort((a, b) => b.stock - a.stock)
  .slice(0, 16)
  .forEach((p) => (p.featured = true));

const categories = CATEGORIES.map((c) => ({
  ...c,
  count: products.filter((p) => p.categories.includes(c.slug)).length,
})).filter((c) => c.count > 0);

fs.mkdirSync(path.join(ROOT, "src", "data"), { recursive: true });
// The photo links are only needed for `npm run photos` and the WooCommerce import, so they're kept out of the site's data.
const sheetPhotos = Object.fromEntries(products.filter((p) => p.sourceImage).map((p) => [p.slug, p.sourceImage]));
fs.writeFileSync(path.join(ROOT, "src", "data", "catalog.json"), JSON.stringify({ categories, products: products.map(({ sourceImage: _s, ...p }) => p) }, null, 1));
fs.writeFileSync(path.join(ROOT, "scripts", "sheet-photos.json"), JSON.stringify(sheetPhotos, null, 1));

/* WooCommerce importer CSV ------------------------------------------ */
const BADGE_TAG = { "wallet-saver": "Wallet Saver", "price-cutter": "Price Cutter", "special-offer": "Special Offer" };
const catName = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name]));
const brandName = Object.fromEntries(BRANDS.map((b) => [b.slug, b.name]));
const curatedImage = (src) =>
  src.startsWith("unsplash:") ? `https://images.unsplash.com/${src.slice(9)}?auto=format&fit=crop&w=1200&h=1200&q=80&fm=jpg` : "";
const wooRows = products.map((p) => ({ ...p, ...(CURATED[p.slug] ?? {}) })).map((p) => ({
  Type: "simple",
  SKU: p.sku,
  Name: p.name,
  Slug: p.slug,
  Published: 1,
  "Is featured?": p.featured ? 1 : 0,
  "Visibility in catalog": "visible",
  "Short description": [p.offerText, p.bestBefore ? `Best before: ${p.bestBefore}` : null].filter(Boolean).join(". "),
  Description: p.description ?? "",
  "Tax status": "taxable",
  "In stock?": p.inStock ? 1 : 0,
  Stock: p.stock ?? "",
  "Regular price": (p.regularPrice ?? p.price).toFixed(2),
  "Sale price": p.regularPrice ? p.price.toFixed(2) : "",
  Categories: catName[p.categories[0]],
  Brands: p.brand ? brandName[p.brand] : "",
  Tags: [...p.badges.map((b) => BADGE_TAG[b]), ...(p.department ? [{ women: "Womens", men: "Mens" }[p.department]] : [])].join(", "),
  // Photos stored under /products/ need uploading to the WordPress media library by hand.
  Images: (CURATED[p.slug]?.image.startsWith("unsplash:") ? curatedImage(CURATED[p.slug].image) : p.sourceImage) ?? "",
  "Attribute 1 name": p.size ? "Pack size" : p.sizes ? "Size" : "",
  "Attribute 1 value(s)": p.size ?? (p.sizes ? p.sizes.join(", ") : ""),
  "Attribute 1 visible": p.size || p.sizes ? 1 : "",
  "Attribute 1 global": p.size || p.sizes ? 0 : "",
  "Meta: best_before": p.bestBefore ?? "",
  "Meta: _ces_bulk": p.wholesale ? "yes" : "",
}));
fs.mkdirSync(path.join(ROOT, "wordpress"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "wordpress", "woocommerce-products.csv"), Papa.unparse(wooRows));

console.log(`✔ ${products.length} products in ${categories.length} categories`);
console.log(`  skipped: ${skipped.hidden} hidden, ${skipped.noPrice} without a price, ${skipped.notSold} not sold (vegetables)`);
console.table(categories.map(({ name, count }) => ({ name, count })));
