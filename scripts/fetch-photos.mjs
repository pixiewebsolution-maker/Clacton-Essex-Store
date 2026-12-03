#!/usr/bin/env node
/**
 * Saves the shop's own product photos from its previous store.link website into public/products/all/.
 *
 * Usage:  npm run import:csv   (writes scripts/sheet-photos.json from the photo links in the sheet)
 *         npm run photos       (downloads any photo that isn't saved yet)
 *         npm run import:csv   (again, so the catalogue picks up the new photos)
 *
 * Each photo is resized to fit 800 x 800px and saved as WebP, named after the product's slug. Photos that are
 * already saved are skipped, so it's safe to run again. Delete a file to download it again.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public", "products", "all");
const list = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "sheet-photos.json"), "utf8"));
fs.mkdirSync(OUT, { recursive: true });

// Only the shop's own image server is used.
const ALLOWED = /^https:\/\/cdn\.store\.link\/products\/clactonessexstores\//;
const todo = Object.entries(list).filter(([slug, url]) => ALLOWED.test(url) && !fs.existsSync(path.join(OUT, `${slug}.webp`)));
console.log(`${todo.length} photos to save`);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let saved = 0;
const failed = [];
for (let i = 0; i < todo.length; i += 4) {
  await Promise.all(
    todo.slice(i, i + 4).map(async ([slug, url]) => {
      try {
        const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; site-migration)" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const input = Buffer.from(await res.arrayBuffer());
        await sharp(input).rotate().resize(800, 800, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, `${slug}.webp`));
        saved++;
      } catch (e) {
        failed.push(`${slug}: ${e.message}`);
      }
    }),
  );
  await wait(250);
}
console.log(`Saved ${saved}.${failed.length ? ` Couldn't save ${failed.length}:\n  ${failed.join("\n  ")}` : ""}`);
