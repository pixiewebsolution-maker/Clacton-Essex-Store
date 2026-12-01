/**
 * Turns banners/designs.json into finished pictures in public/banners/, and updates
 * src/data/banners.json and src/data/pictures.json so the website uses them.
 *
 *   npm run banners             build every picture
 *   npm run banners -- rice     build only the pictures whose name contains "rice"
 *   npm run banners -- rice --preview    save drafts in banners/preview without changing the website
 *
 * Banners ("home", "promo" and "page") are made twice: a wide one for computers and a taller one for phones.
 * Pictures ("tile" and "feature") have no text and one size. Chrome or Edge draws them using
 * banners/studio.js, so one of those browsers must be installed. The README explains the settings.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const preview = args.includes("--preview");
const only = args.find((a) => !a.startsWith("--"));
const outDir = preview ? path.join(root, "banners", "preview") : path.join(root, "public", "banners");
const read = (...file) => JSON.parse(fs.readFileSync(path.join(root, ...file), "utf8"));
const save = (data, ...file) => fs.writeFileSync(path.join(root, ...file), `${JSON.stringify(data, null, 2)}\n`);
const { backdrops, designs } = read("banners", "designs.json");
const studio = fs.readFileSync(path.join(root, "banners", "studio.js"), "utf8");

const SIZES = {
  home: { wide: [2400, 900], phone: [1080, 1350] },
  promo: { wide: [2400, 760], phone: [1080, 1200] },
  page: { wide: [2400, 700], phone: [1080, 960] },
  tile: { square: [1000, 1000] },
  feature: { large: [1600, 1200] },
};

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && fs.existsSync(p));
if (!browser) throw new Error("Install Chrome or Edge, or set CHROME_PATH to the browser's location.");

/** The image itself, ready to put in the page. */
const embed = (file) => `data:image/webp;base64,${fs.readFileSync(path.join(root, file)).toString("base64")}`;

/** Sharper banner versions of a product come first, then the shop's normal product photos. */
function productImage(name) {
  const file = [`banners/products/${name}.webp`, `public/categories/${name}.webp`, `public/products/${name}.webp`, `public/photos/${name}.webp`].find((p) =>
    fs.existsSync(path.join(root, p)),
  );
  if (!file) throw new Error(`No image found for "${name}"`);
  return embed(file);
}

/** Makes text safe to use in the page, and keeps words like "slip-ons" on one line. */
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\S+-\S+/g, '<span style="white-space:nowrap">$&</span>');

/** Where the text and products go in each kind of picture. */
function layout(kind, size, W, H, float) {
  if (kind === "tile") return { area: { x: 50, y: 0, w: W - 100, h: H * 0.76 }, floor: H * 0.14, wall: { x: 45, y: 45, w: W - 90, h: H - 90 } };
  if (kind === "feature") return { area: { x: 130, y: 0, w: W - 260, h: H * 0.72 }, floor: H * 0.15, wall: { x: 90, y: 90, w: W - 180, h: H - 180 } };
  const home = kind !== "page"; // home and promo banners also have a button
  if (size === "phone") {
    const text = { x: 64, y: home ? 76 : 60, w: W - 128, h: H * (home ? 0.4 : 0.34) };
    return { text, area: { x: 40, y: 0, w: W - 80, h: H * (kind === "promo" ? 0.4 : home ? 0.44 : 0.47) }, floor: H * (home ? 0.09 : 0.1), wall: { x: 30, y: 20, w: W - 60, h: H * (home ? 0.52 : 0.56) } };
  }
  const text = { x: 176, y: home ? 70 : 50, w: W * (float ? 0.345 : 0.365), h: H - (home ? 140 : 100) };
  return { text, area: { x: W * 0.46, y: 0, w: W * 0.49, h: H * (home ? 0.81 : 0.79) }, floor: H * (home ? 0.11 : 0.12), wall: { x: W * 0.45, y: H * 0.03, w: W * 0.51, h: H * 0.94 } };
}

function html(design, size, W, H) {
  const phone = size === "phone";
  const d = { scene: "stand", backdrop: "sage", ...design, ...(phone ? design.phone : {}) };
  const look = backdrops[d.backdrop];
  if (!look) throw new Error(`There's no backdrop called "${d.backdrop}"`);
  const place = layout(d.kind, size, W, H, d.scene !== "stand");
  const { text } = place;
  const data = {
    W,
    H,
    phone,
    scene: d.scene,
    colour: look.colour,
    stone: look.stone,
    dark: Boolean(look.dark),
    window: d.window ?? 1,
    glow: d.glow ?? (size === "wide" ? [0.74, 0.58] : phone ? [0.6, 0.5] : [0.56, 0.6]),
    depth: d.depth,
    curve: d.curve,
    floor: place.floor,
    area: d.scene === "stand" ? place.area : place.wall,
    headline: phone ? (d.kind === "page" ? 108 : 120) : d.kind === "home" ? 148 : 128,
    products: d.products.map((p) => (typeof p === "string" ? { name: p } : p)).map((p) => ({ h: 1, ...p, src: productImage(p.name) })),
  };
  const ink = look.dark ? "#ffffff" : "#14231b";

  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=block">
<style>
*{margin:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;background:${look.colour};font-family:Poppins,sans-serif;color:${ink}}
#room{position:absolute;inset:0}
#stage>*{position:absolute}
.product{filter:drop-shadow(0 3px 5px rgb(10 25 15/.14))}
.contact{border-radius:50%;background:rgb(12 24 16/.5);filter:blur(7px)}
.plate{border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px rgb(0 0 0/.05)}
.plate i{position:absolute;inset:5.5%;border-radius:50%;background-size:cover;background-position:center;box-shadow:inset 0 6px 16px rgb(0 0 0/.25)}
.text{position:absolute;display:flex;flex-direction:column;justify-content:${phone ? "flex-start" : "center"}}
h1{font-weight:700;line-height:1.08;letter-spacing:-.03em;word-spacing:.05em;text-wrap:balance}
p{font-weight:500;line-height:1.4;margin-top:.62em;text-wrap:balance;opacity:.86}
.btn{display:inline-block;font-weight:600;font-size:${phone ? 44 : 42}px;line-height:1;margin-top:1.05em;padding:.72em 1.25em;border-radius:.42em;background:${look.dark ? "#ffffff" : "#0b5c3b"};color:${look.dark ? "#0b4a31" : "#ffffff"}}
.logo{display:block;height:${phone ? 108 : 124}px;margin-bottom:${phone ? 24 : 34}px;padding:20px 34px;border-radius:18px;background:${d.logoBack ?? "#ffffff"}}
</style></head><body>
<canvas id="room" width="${W}" height="${H}"></canvas>
<div id="stage"></div>
${
  d.title && text
    ? `<div class="text" style="left:${text.x}px;top:${text.y}px;width:${text.w}px;height:${text.h}px"><div id="copy">
${d.logo ? `<img class="logo" src="${embed(`public/brands/${d.logo}.webp`)}">` : ""}
<h1>${esc(d.title)}</h1>${d.text ? `<p>${esc(d.text)}</p>` : ""}${d.cta ? `<span class="btn">${esc(d.cta)}</span>` : ""}
</div></div>`
    : ""
}
<script>const D=${JSON.stringify(data).replace(/</g, "\\u003c")};
${studio}</script></body></html>`;
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "banners-"));

/** Starts a private, hidden browser and returns a function that sends it commands. */
async function openBrowser() {
  const profile = path.join(temp, "profile");
  const child = spawn(
    browser,
    ["--headless=new", "--hide-scrollbars", "--no-first-run", "--enable-unsafe-swiftshader", `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank"],
    { stdio: "ignore" },
  );
  const portFile = path.join(profile, "DevToolsActivePort");
  for (let i = 0; !fs.existsSync(portFile) || !fs.readFileSync(portFile, "utf8").includes("/devtools"); i++) {
    if (i > 150) throw new Error("The browser didn't start");
    await new Promise((r) => setTimeout(r, 100));
  }
  const [port, route] = fs.readFileSync(portFile, "utf8").trim().split(/\r?\n/);
  const socket = new WebSocket(`ws://127.0.0.1:${port}${route}`);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Couldn't connect to the browser"));
  });
  const waiting = new Map();
  let next = 0;
  socket.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    const w = waiting.get(msg.id);
    if (!w) return;
    waiting.delete(msg.id);
    if (msg.error) w.reject(new Error(msg.error.message));
    else w.resolve(msg.result);
  };
  const send = (method, params = {}, sessionId = undefined) =>
    new Promise((resolve, reject) => {
      const id = ++next;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  const close = async () => {
    const closed = new Promise((r) => child.once("exit", r));
    await send("Browser.close").catch(() => child.kill());
    await closed;
  };
  return { send, close };
}

async function shoot(send, name, size, design) {
  const [W, H] = SIZES[design.kind][size];
  const id = `${name}-${size}`;
  const page = path.join(temp, `${id}.html`);
  fs.writeFileSync(page, html(design, size, W, H));

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const tab = (method, params) => send(method, params, sessionId);
  await tab("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await tab("Page.navigate", { url: pathToFileURL(page).href });
  // Only take the picture once the room, every product and the font are ready.
  for (let i = 0; ; i++) {
    const { result } = await tab("Runtime.evaluate", { expression: "document.title + '|' + (document.title === 'failed' ? document.body.textContent : '')" });
    const [title, text] = String(result.value).split("|");
    if (title === "ready") break;
    if (title === "failed" || i > 1800) throw new Error(`Couldn't draw ${id}: ${text || "it took too long"}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  const { data } = await tab("Page.captureScreenshot", { format: "png" });
  await send("Target.closeTarget", { targetId });

  const image = await sharp(Buffer.from(data, "base64")).webp({ quality: 88, effort: 6, smartSubsample: true }).toBuffer({ resolveWithObject: true });
  if (image.info.width !== W || image.info.height !== H) throw new Error(`${id} is ${image.info.width}x${image.info.height}, not ${W}x${H}`);

  // A changed picture gets a new name, so nobody sees an old copy saved by their browser. Old files are kept.
  const file = preview ? `${id}.webp` : `${id}-${createHash("sha256").update(image.data).digest("hex").slice(0, 8)}.webp`;
  fs.writeFileSync(path.join(outDir, file), image.data);
  console.log(`${file}  ${Math.round(image.info.size / 1024)} KB`);
  return `/banners/${file}`;
}

fs.mkdirSync(outDir, { recursive: true });
const jobs = Object.entries(designs).filter(([name]) => !only || name.includes(only));
if (!jobs.length) throw new Error(`No picture name contains "${only}"`);

const list = read("src", "data", "banners.json");
const pictures = read("src", "data", "pictures.json");
let chrome;
try {
  chrome = await openBrowser();
  for (const [name, design] of jobs) {
    const files = {};
    for (const size of Object.keys(SIZES[design.kind])) files[size] = await shoot(chrome.send, name, size, design);
    if (files.wide) {
      const alt = [design.title, design.text, design.cta].filter(Boolean).join(". ");
      list.banners[name] = { ...(design.href && { href: design.href }), alt, ...files };
    } else {
      pictures[name] = files.square ?? files.large;
    }
  }
  if (!preview) {
    save(list, "src", "data", "banners.json");
    save(pictures, "src", "data", "pictures.json");
  }
} finally {
  await chrome?.close();
  fs.rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
