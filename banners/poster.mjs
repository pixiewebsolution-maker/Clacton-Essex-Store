/**
 * Poster-style pictures, in the style of the shop's own printed posters: a photo scene, the shop's badge, a
 * script line, a large headline, a ribbon, a button and a band of shop details along the bottom.
 *
 * The scenes in banners/scenes/ were made with an image generator and have no products or words in them.
 * The products are the shop's real photos placed on top, so their labels are never redrawn. The words are
 * set here, so they stay sharp and can be changed at any time.
 *
 * A design uses this style when it has a "poster" setting, which names one of the scenes in designs.json.
 */

/** Small line icons (from Lucide) for the band of shop details. */
const ICONS = {
  truck:
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  store:
    '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  boxes:
    '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M15.5 13.6c-.4.9-1.6 1.4-2.6 1.1a7.6 7.6 0 0 1-4.6-4.6c-.3-1 .2-2.2 1.1-2.6l.6.1.8 1.6-.6 1a5.4 5.4 0 0 0 2.5 2.5l1-.6 1.6.8z"/>',
};

const icon = (name, size, colour) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${colour}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

/** Gold lettering, shared by several themes. */
const GOLD = "linear-gradient(180deg,#fff6cf 0%,#f6d27a 38%,#c8922e 62%,#f3cf73 82%,#fff0bd 100%)";
const GOLD_FLAT = "linear-gradient(180deg,#f9e08f 0%,#e2ad45 55%,#c98f2a 100%)";

/**
 * Colours for each theme. "title" is a colour or a gradient for the headline, "veil" is the colour that
 * softly shades the scene behind the words.
 */
export const THEMES = {
  red: { kicker: "#fff1d6", title: GOLD, ribbon: GOLD_FLAT, ribbonInk: "#6d0d14", cta: GOLD_FLAT, ctaInk: "#5c0a10", band: "linear-gradient(180deg,#7a0d16,#560910)", bandInk: "#fff1d6", accent: "#e8b84f", veil: "58 4 8", dark: true },
  pine: { kicker: "#fff1d6", title: GOLD, ribbon: "linear-gradient(180deg,#c3202c,#8e0f18)", ribbonInk: "#fff4e0", cta: GOLD_FLAT, ctaInk: "#0d3b26", band: "linear-gradient(180deg,#0f4a30,#0a3321)", bandInk: "#fff1d6", accent: "#e8b84f", veil: "8 34 22", dark: true },
  navy: { kicker: "#1a3f8f", title: "#10275a", ribbon: GOLD_FLAT, ribbonInk: "#10275a", cta: "#10275a", ctaInk: "#ffffff", band: "linear-gradient(180deg,#163a7a,#0d2350)", bandInk: "#ffffff", accent: "#e8b84f", veil: "252 244 228", dark: false },
  midnight: { kicker: "#f3d9a4", title: GOLD, ribbon: GOLD_FLAT, ribbonInk: "#0d2350", cta: GOLD_FLAT, ctaInk: "#0d2350", band: "linear-gradient(180deg,#132d63,#0a1c40)", bandInk: "#ffffff", accent: "#e8b84f", veil: "8 18 40", dark: true },
  fresh: { kicker: "#0b7a33", title: "#0a5a26", ribbon: "linear-gradient(180deg,#22a046,#0b6b2e)", ribbonInk: "#ffe24d", cta: "linear-gradient(180deg,#ffe14a,#f5c400)", ctaInk: "#0a4a1f", band: "linear-gradient(180deg,#14803a,#0a5a26)", bandInk: "#ffffff", accent: "#ffd21f", veil: "250 252 242", dark: false, plateTitle: "#ffffff", plateKicker: "#ffe24d" },
  teal: { kicker: "#0f5552", title: "#0d3a38", ribbon: GOLD_FLAT, ribbonInk: "#0d3a38", cta: "#0f4c4a", ctaInk: "#ffffff", band: "linear-gradient(180deg,#125a57,#0b3c3a)", bandInk: "#ffffff", accent: "#e8b84f", veil: "240 228 208", dark: false },
  ocean: { kicker: "#9fd4ff", title: "linear-gradient(180deg,#ffffff 0%,#dcefff 60%,#a9d4fb 100%)", ribbon: "linear-gradient(180deg,#2a86cf,#11568f)", ribbonInk: "#ffffff", cta: "#ffffff", ctaInk: "#0a2a4f", band: "linear-gradient(180deg,#0c2747,#06182e)", bandInk: "#ffffff", accent: "#4fb3ff", veil: "5 14 28", dark: true, plateTitle: "linear-gradient(180deg,#ffffff 0%,#dcefff 60%,#a9d4fb 100%)", plateKicker: "#9fd4ff" },
  wine: { kicker: "#ffe3b0", title: GOLD, ribbon: GOLD_FLAT, ribbonInk: "#5a0d1c", cta: GOLD_FLAT, ctaInk: "#5a0d1c", band: "linear-gradient(180deg,#6a1020,#470a15)", bandInk: "#fff1d6", accent: "#e8b84f", veil: "48 6 14", dark: true },
  spice: { kicker: "#ffcf6e", title: GOLD, ribbon: "linear-gradient(180deg,#d9531a,#9a3412)", ribbonInk: "#fff3dc", cta: GOLD_FLAT, ctaInk: "#3a1a05", band: "linear-gradient(180deg,#2a1d15,#17100b)", bandInk: "#fff3dc", accent: "#f59e0b", veil: "16 12 10", dark: true },
  larder: { kicker: "#8a4512", title: "#4a2208", ribbon: "linear-gradient(180deg,#2a7d45,#1a5a31)", ribbonInk: "#ffffff", cta: "#4a2208", ctaInk: "#ffffff", band: "linear-gradient(180deg,#4a2c12,#2e1b0b)", bandInk: "#fff3dc", accent: "#e6b45a", veil: "252 240 218", dark: false },
};

/** Makes text safe to use in the page. */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The finished page for one poster picture.
 * @param {object} d the design, with the phone settings already merged in
 * @param {string} size "wide", "phone", "square" or "large"
 * @param {object} scene the scene's settings from designs.json, plus `src` (the embedded photo)
 * @param {object} shop the badge image and the details for the band
 */
export function posterHtml(d, size, W, H, scene, products, shop) {
  const theme = THEMES[d.theme ?? scene.theme];
  if (!theme) throw new Error(`There's no poster theme called "${d.theme ?? scene.theme}"`);
  // Home banners, promos and the large feature pictures are full posters, packed like the shop's printed ones
  // Category and brand banners are packed the same way, in the page banner's shorter shape
  if (d.kind === "home" || d.kind === "promo" || d.kind === "feature" || (d.kind === "page" && /^(category|brand)-/.test(d.name ?? "")))
    return fullPoster(d, size, W, H, scene, products, shop, theme);
  const phone = size !== "wide";
  const pictureOnly = d.kind === "tile" || d.kind === "feature";
  const big = d.kind === "home" || d.kind === "promo"; // these have the badge, a button and the band
  const centre = !phone && (d.layout ?? scene.layout) === "centre";
  const fit = scene[phone ? "phone" : "wide"];
  const flip = !phone && Boolean(d.flip);

  // Sizes in pixels, scaled to the picture
  const u = phone ? W / 1080 : H / 900;
  const s = {
    badge: Math.round((big ? (phone ? 150 : 178) : 0) * u),
    kicker: Math.round((phone ? 78 : centre ? 84 : d.kind === "page" ? 74 : 84) * (phone ? u : u)),
    title: Math.round((phone ? 104 : centre ? 116 : d.kind === "page" ? 108 : 112) * u),
    ribbon: Math.round((phone ? 40 : 40) * u),
    cta: Math.round((phone ? 40 : 38) * u),
    band: big ? Math.round((phone ? 96 : 84) * u) : 0,
  };
  const pad = Math.round((phone ? 56 : 120) * u);
  const veil = theme.veil;
  const shade = pictureOnly
    ? ""
    : phone
      ? `linear-gradient(180deg,rgb(${veil}/.82) 0%,rgb(${veil}/.55) 30%,rgb(${veil}/0) 50%)`
      : centre
        ? `radial-gradient(ellipse 60% 55% at 50% 18%,rgb(${veil}/.72),rgb(${veil}/0) 100%)`
        : `linear-gradient(90deg,rgb(${veil}/.86) 0%,rgb(${veil}/.62) 26%,rgb(${veil}/.18) 44%,rgb(${veil}/0) 54%)`;

  const gradientTitle = theme.title.startsWith("linear");
  const words = pictureOnly
    ? ""
    : `<div id="copy" class="${centre || phone ? "mid" : "left"}">
${d.logo ? `<img class="brandlogo" src="${shop.logo(d.logo)}" alt="">` : ""}
${d.kicker ? `<div class="kicker">${esc(d.kicker)}</div>` : ""}
<h1><span>${esc(d.title)}</span></h1>
${d.text ? `<div class="ribbon"><span>${esc(d.text)}</span></div>` : ""}
${d.cta && big && !centre ? `<div class="cta">${esc(d.cta)}</div>` : ""}
</div>`;

  const bandItems = phone
    ? [
        ["truck", "We deliver, wholesale and retail"],
        ["chat", shop.phone],
      ]
    : [
        ["truck", `Free local delivery over £${shop.freeOver}`],
        ["store", "Free click and collect"],
        ["boxes", "Wholesale and retail"],
        ["chat", `WhatsApp ${shop.phone}`],
      ];
  const band = big
    ? `<div id="band">${bandItems
        .map(([i, t]) => `<div class="item">${i === "chat" ? `<b class="wa">${icon("chat", Math.round(s.band * 0.34), "#ffffff")}</b>` : icon(i, Math.round(s.band * 0.4), theme.accent)}<span>${esc(t)}</span></div>`)
        .join('<i class="rule"></i>')}</div>`
    : "";

  const data = {
    W,
    H,
    phone,
    centre,
    flip,
    pictureOnly,
    table: fit.table,
    // Square pictures have no words, so the products can use almost the whole width
    area: pictureOnly ? [0.07, 0.93] : flip ? [1 - fit.area[1], 1 - fit.area[0]] : fit.area,
    // Wide home banners show the whole height of the scene. Shorter pictures keep the table and lose some sky.
    focus: d.focus ?? (phone ? (d.kind === "home" || d.kind === "promo" ? [0.5, 0.5] : [0.5, 1]) : d.kind === "page" ? [0.5, 0.72] : [0.5, 0.5]),
    band: s.band,
    pad,
    topRoom: pictureOnly ? H * 0.1 : null,
    tallest: d.tallest ?? (pictureOnly ? 0.6 : phone ? 0.42 : 0.62),
    products: products.map((p) => ({ h: p.h ?? 1, gap: p.gap ?? 0.035, src: p.src })),
  };

  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Playfair+Display:wght@700;800;900&family=Poppins:wght@500;600;700;800&display=block">
<style>
*{margin:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;background:#222;font-family:Poppins,sans-serif;-webkit-font-smoothing:antialiased}
#scene{position:absolute;${flip ? "transform:scaleX(-1);" : ""}}
#shade{position:absolute;inset:0;background:${shade || "none"}}
.product{position:absolute;filter:drop-shadow(0 ${Math.round(14 * u)}px ${Math.round(18 * u)}px rgb(0 0 0/.32))}
.contact{position:absolute;border-radius:50%;background:rgb(0 0 0/.55);filter:blur(${Math.round(9 * u)}px)}
#badge{position:absolute;left:${Math.round((phone ? 40 : 64) * u)}px;top:${Math.round((phone ? 36 : 44) * u)}px;height:${s.badge}px;padding:${Math.round(14 * u)}px ${Math.round(18 * u)}px;border-radius:${Math.round(22 * u)}px;background:#fff;box-shadow:0 0 0 ${Math.max(3, Math.round(4 * u))}px #e2b24f,0 ${Math.round(12 * u)}px ${Math.round(30 * u)}px rgb(0 0 0/.35)}
#badge img{display:block;height:100%}
#copy{position:absolute;display:flex;flex-direction:column}
#copy.left{left:${pad}px;align-items:flex-start;text-align:left;width:${Math.round(W * (d.kind === "page" ? 0.4 : 0.35))}px}
#copy.mid{left:${pad}px;right:${pad}px;align-items:center;text-align:center}
.brandlogo{height:${Math.round((phone ? 110 : 120) * u)}px;margin-bottom:${Math.round(22 * u)}px;padding:${Math.round(16 * u)}px ${Math.round(28 * u)}px;border-radius:${Math.round(18 * u)}px;background:#fff;box-shadow:0 ${Math.round(8 * u)}px ${Math.round(22 * u)}px rgb(0 0 0/.2)}
.kicker{font-family:'Kaushan Script',cursive;font-size:${s.kicker}px;line-height:1.1;color:${theme.kicker};text-shadow:0 ${Math.round(3 * u)}px ${Math.round(10 * u)}px rgb(0 0 0/${theme.dark ? ".45" : ".12"});margin-bottom:${Math.round(4 * u)}px}
h1{font-family:'Playfair Display',serif;font-weight:900;font-size:${s.title}px;line-height:1.02;letter-spacing:-.01em;text-wrap:balance;filter:drop-shadow(0 ${Math.round(4 * u)}px ${Math.round(6 * u)}px rgb(0 0 0/${theme.dark ? ".5" : ".14"}))}
h1 span{${gradientTitle ? `background:${theme.title};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${theme.title}`}}
.ribbon{margin-top:${Math.round(26 * u)}px;filter:drop-shadow(0 ${Math.round(6 * u)}px ${Math.round(10 * u)}px rgb(0 0 0/.3))}
.ribbon span{display:inline-block;font-weight:600;font-size:${s.ribbon}px;line-height:1.25;padding:.42em 1.55em;background:${theme.ribbon};color:${theme.ribbonInk};clip-path:polygon(0 0,100% 0,calc(100% - .7em) 50%,100% 100%,0 100%,.7em 50%);text-wrap:balance}
.cta{margin-top:${Math.round(30 * u)}px;font-weight:700;font-size:${s.cta}px;line-height:1;padding:.7em 1.4em;border-radius:999px;background:${theme.cta};color:${theme.ctaInk};box-shadow:0 ${Math.round(8 * u)}px ${Math.round(20 * u)}px rgb(0 0 0/.3)}
#band{position:absolute;left:0;right:0;bottom:0;height:${s.band}px;display:flex;align-items:center;justify-content:space-evenly;padding:0 ${Math.round(30 * u)}px;background:${theme.band};border-top:${Math.max(3, Math.round(4 * u))}px solid ${theme.accent};color:${theme.bandInk};font-weight:600;font-size:${Math.round((phone ? 32 : 30) * u)}px;white-space:nowrap}
#band .item{display:flex;align-items:center;gap:.55em}
#band .rule{width:2px;height:46%;background:${theme.accent};opacity:.6}
#band .wa{display:grid;place-items:center;width:${Math.round(s.band * 0.56)}px;height:${Math.round(s.band * 0.56)}px;border-radius:50%;background:#25a244}
</style></head><body>
<img id="scene" src="${scene.src}" alt="">
<div id="shade"></div>
<div id="stage"></div>
${words}
${big ? `<div id="badge"><img src="${shop.badge}" alt=""></div>` : ""}
${band}
<script>const P=${JSON.stringify(data).replace(/</g, "\\u003c")};
${PLACE}</script></body></html>`;
}

/** Runs in the page: fits the scene, places the words and stands the products on the table. */
const PLACE = `
const load = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("An image didn't load")); }));
(async () => {
  try {
    await document.fonts.load("80px 'Kaushan Script'");
    await document.fonts.load("900 80px 'Playfair Display'");
    await document.fonts.load("600 40px Poppins");
    await document.fonts.ready;
    const scene = document.getElementById("scene");
    await load(scene);

    // The scene covers the picture, cropped around its focus point
    const k = Math.max(P.W / scene.naturalWidth, P.H / scene.naturalHeight);
    const sw = scene.naturalWidth * k, sh = scene.naturalHeight * k;
    const sx = (P.W - sw) * P.focus[0], sy = (P.H - sh) * P.focus[1];
    Object.assign(scene.style, { left: sx + "px", top: sy + "px", width: sw + "px", height: sh + "px" });

    const floor = Math.min(sy + P.table * sh, P.H - P.band - P.H * 0.035);
    const copy = document.getElementById("copy");
    const badge = document.getElementById("badge");
    const above = P.band; // the band along the bottom
    let top = P.topRoom ?? 0;
    if (copy) {
      if (P.phone) {
        copy.style.top = (badge ? badge.offsetTop + badge.offsetHeight + P.H * 0.012 : P.pad * 0.8) + "px";
      } else if (P.centre) {
        copy.style.top = P.H * 0.045 + "px";
      } else {
        // Beside the badge, centred in the space above the band
        if (badge) copy.style.left = badge.offsetLeft + badge.offsetWidth + P.W * 0.022 + "px";
        copy.style.top = Math.max(P.H * 0.04, (P.H - above - copy.offsetHeight) / 2) + "px";
      }
      if (P.phone || P.centre) top = copy.offsetTop + copy.offsetHeight + P.H * 0.03;
      else top = P.H * 0.1;
    }

    // Stand the products in a row on the table, between the scene's own props
    const stage = document.getElementById("stage");
    const imgs = await Promise.all(P.products.map(async (p) => {
      const img = new Image();
      img.src = p.src;
      img.className = "product";
      await load(img);
      return { img, ...p };
    }));
    if (imgs.length) {
      let tall = Math.min(P.H * P.tallest, floor - top);
      let x0 = sx + P.area[0] * sw, x1 = sx + P.area[1] * sw;
      if (copy && !P.phone && !P.centre) x0 = Math.max(x0, copy.offsetLeft + copy.offsetWidth + P.W * 0.02);
      const room = x1 - x0;
      const sizes = imgs.map((p) => ({ h: tall * p.h, w: (tall * p.h * p.img.naturalWidth) / p.img.naturalHeight }));
      const gaps = imgs.slice(1).reduce((t, p) => t + p.gap * P.W, 0);
      const total = sizes.reduce((t, z) => t + z.w, 0) + gaps;
      const fitk = Math.min(1, room / total);
      let x = x0 + (room - total * fitk) / 2;
      imgs.forEach((p, i) => {
        if (i) x += p.gap * P.W * fitk;
        const w = sizes[i].w * fitk, h = sizes[i].h * fitk;
        const shadow = document.createElement("div");
        shadow.className = "contact";
        Object.assign(shadow.style, { left: x + w * 0.08 + "px", top: floor - h * 0.02 - w * 0.05 + "px", width: w * 0.84 + "px", height: w * 0.1 + "px" });
        stage.append(shadow);
        Object.assign(p.img.style, { left: x + "px", top: floor - h + "px", width: w + "px", height: h + "px" });
        stage.append(p.img);
        x += w;
      });
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    document.title = "ready";
  } catch (e) {
    document.body.textContent = e.message;
    document.title = "failed";
  }
})();
`;

/** The features shown along a full poster when a design doesn't name its own: the shop's services. */
const SERVICES = [
  ["truck", "Free delivery", "over £40"],
  ["store", "Free click", "and collect"],
  ["badge-check", "Quality", "you can trust"],
  ["message-circle", "Help on", "WhatsApp"],
];

/** A star-shaped price burst, as a clip-path. */
const STAR = (() => {
  const pts = [];
  for (let i = 0; i < 40; i++) {
    const r = i % 2 ? 41 : 50;
    const a = (Math.PI * 2 * i) / 40 - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
  }
  return `polygon(${pts.join(",")})`;
})();

/**
 * A full poster, packed like the shop's printed ones: the badge and a script line at the top, the products
 * standing large in the scene, a headline plate with a ribbon, a row of features, and a band with delivery,
 * WhatsApp and the shop's address.
 *
 * Wide banners keep the words in a column on the left and the products on the right. Phone banners and the
 * large feature pictures stack everything, like a printed poster. Category and brand banners on phones are
 * shorter, so they leave out the row of features and keep the band to one line. A brand banner shows the
 * brand's logo beside the shop's badge, in place of the sign-off.
 */
function fullPoster(d, size, W, H, scene, products, shop, theme) {
  const mode = size === "wide" ? "wide" : d.kind === "feature" ? "large" : d.kind === "page" ? "short" : "tall";
  const u = mode === "wide" ? H / 900 : mode === "large" ? W / 1600 : W / 1080;
  const px = (n) => `${Math.round(n * u)}px`;
  const fit = scene[mode === "wide" ? "wide" : "phone"];
  const tall = mode === "tall" || mode === "short"; // stacked in one column
  const ink = theme.dark ? "#ffffff" : theme.title.startsWith("linear") ? "#1d2a22" : theme.title;
  const plateTitle = theme.plateTitle ?? GOLD;
  const gradientTitle = plateTitle.startsWith("linear");
  const features = (Array.isArray(d.features) ? d.features : SERVICES).slice(0, 4);
  const showFeatures = d.features !== false && !(mode === "tall" && d.kind === "promo") && !(mode === "short" && !d.phoneFeatures);
  const signoff = d.signoff ?? "Freshness. Quality. Always.";
  const sizes = {
    wide: { badge: 128, kicker: 56, title: d.kind === "promo" ? 100 : 106, ribbon: 34, cta: 32, feature: 23, circle: 62, band: 112 },
    tall: { badge: 150, kicker: 58, title: 104, ribbon: 34, cta: 34, feature: 25, circle: 68, band: 0 },
    large: { badge: 160, kicker: 64, title: 136, ribbon: 36, cta: 34, feature: 27, circle: 74, band: 128 },
    short: { badge: 116, kicker: 50, title: 92, ribbon: 30, cta: 30, feature: 22, circle: 58, band: 124 },
  }[mode];

  const plate = `<div class="platewrap">
<div class="plate">${d.kicker ? `<div class="pk">${esc(d.kicker)}</div>` : ""}<h1><span>${esc(d.title)}</span></h1></div>
${d.text || (d.cta && mode === "wide") ? `<div class="riborow">${d.text ? `<div class="ribbon"><span>${esc(d.text)}</span></div>` : ""}${d.cta && mode === "wide" ? `<div class="cta">${esc(d.cta)}</div>` : ""}</div>` : ""}
</div>`;

  const featureRow = showFeatures
    ? `<div class="features">${features
        .map(([i, a, b]) => `<div class="f"><b>${shop.icon(i, Math.round(sizes.circle * 0.5 * u), theme.accent)}</b><span>${esc(a)}${b ? `<br>${esc(b)}` : ""}</span></div>`)
        .join('<i class="frule"></i>')}</div>`
    : "";

  const burst = d.burst
    ? `<div class="burst"><div><small>${esc(d.burst.top)}</small><strong>${esc(d.burst.big)}</strong>${d.burst.bottom ? `<small>${esc(d.burst.bottom)}</small>` : ""}</div></div>`
    : "";

  const wa = (n) => `<b class="wa" style="width:${px(n)};height:${px(n)}">${shop.icon("message-circle", Math.round(n * 0.58 * u), "#ffffff")}</b>`;
  const deliver = `<div class="deliver">${shop.icon("truck", Math.round((mode === "tall" ? 78 : mode === "short" ? 56 : 64) * u), theme.accent)}<div><em>We deliver</em><strong>Wholesale &amp; retail</strong></div></div>`;
  const phoneLine = (n) => `<div class="phone">${wa(n * 1.25)}<span>${esc(shop.phone)}</span></div>`;
  const address = `<div class="addr">${shop.icon("map-pin", Math.round(34 * u), theme.accent)}<span>${esc(shop.address[0])}<br>${esc(shop.address[1])}</span></div>`;

  const signoffOrLogo = d.logo
    ? `<div class="brand" style="background:${d.logoBack ?? "#ffffff"}"><img src="${shop.logo(d.logo)}" alt=""></div>`
    : `<div class="signoff">${esc(signoff)}</div>`;

  let body;
  if (mode === "wide") {
    body = `<div id="col">
<div class="head"><div id="badge"><img src="${shop.badge}" alt=""></div>${signoffOrLogo}</div>
${plate}
${featureRow}
</div>
<div id="stage">${burst}</div>
<div id="band">${deliver}<i class="rule"></i>${phoneLine(40)}<i class="rule"></i>${address}</div>`;
  } else if (mode === "large") {
    body = `<div id="col">
<div class="head"><div id="badge"><img src="${shop.badge}" alt=""></div>${plate}</div>
<div id="stage">${burst}</div>
${featureRow}
</div>
<div id="band">${deliver}<i class="rule"></i>${phoneLine(44)}<i class="rule"></i><div class="signoff small">${esc(signoff)}</div></div>`;
  } else {
    body = `<div id="col">
<div class="head"><div id="badge"><img src="${shop.badge}" alt=""></div>${signoffOrLogo}</div>
<div id="stage">${burst}</div>
${plate}
${featureRow}
</div>
<div id="band">${deliver}${mode === "short" ? '<i class="rule"></i>' : ""}<div class="pill">${phoneLine(mode === "short" ? 36 : 46)}</div></div>`;
  }

  const data = {
    W,
    H,
    mode,
    veil: theme.veil,
    table: fit.table,
    focusX: d.focusX ?? (mode === "wide" ? 0.62 : 0.5),
    zoom: d.zoom ?? 1,
    tallest: d.tallest ?? 0.97,
    products: products.map((p) => ({ h: p.h ?? 1, gap: p.gap ?? -0.05, src: p.src })),
  };

  const bandH = mode === "tall" ? null : px(sizes.band);
  const big = (n, m) => px(mode === "tall" ? n : mode === "short" ? m : n); // sizes that differ on short phone banners
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Lilita+One&family=Poppins:ital,wght@0,500;0,600;0,700;0,800;1,700;1,800;1,900&display=block">
<style>
*{margin:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;background:#222;font-family:Poppins,sans-serif;-webkit-font-smoothing:antialiased;color:${ink}}
#scene{position:absolute}
#shade{position:absolute;inset:0}
#products{position:absolute;inset:0}
.product{position:absolute;filter:drop-shadow(0 ${px(16)} ${px(20)} rgb(0 0 0/.38))}
.contact{position:absolute;border-radius:50%;background:rgb(0 0 0/.6);filter:blur(${px(10)})}
#col{position:absolute;display:flex;flex-direction:column}
${
  mode === "wide"
    ? `#col{left:${px(56)};top:${px(30)};width:${Math.round(W * 0.47)}px;bottom:${Math.round(sizes.band * u + 22 * u)}px;justify-content:space-between;align-items:flex-start}
#stage{position:absolute;left:${Math.round(W * 0.47 + 80 * u)}px;right:${px(40)};top:${px(28)};bottom:${Math.round(sizes.band * u + 14 * u)}px}`
    : mode === "large"
      ? `#col{left:${px(44)};right:${px(44)};top:${px(32)};bottom:${Math.round(sizes.band * u + 18 * u)}px;gap:${px(18)}}
#stage{position:relative;flex:1;min-height:0}`
      : `#col{left:${px(40)};right:${px(40)};top:${px(mode === "short" ? 26 : 32)};bottom:${px(mode === "short" ? sizes.band + 18 : 250)};gap:${px(mode === "short" ? 12 : 16)};align-items:stretch}
#stage{position:relative;flex:1;min-height:0}`
}
.head{display:flex;align-items:center;gap:${px(28)};${tall ? "justify-content:space-between;" : ""}}
.brand{flex:none;height:${px(sizes.badge)};padding:${px(16)} ${px(30)};border-radius:${px(20)};box-shadow:0 0 0 ${px(4)} ${theme.accent},0 ${px(10)} ${px(26)} rgb(0 0 0/.35)}
.brand img{display:block;height:100%;max-width:${px(mode === "short" ? 520 : 600)};object-fit:contain}
#badge{flex:none;height:${px(sizes.badge)};padding:${px(12)} ${px(16)};border-radius:${px(20)};background:#fff;box-shadow:0 0 0 ${px(4)} #e2b24f,0 ${px(10)} ${px(26)} rgb(0 0 0/.35)}
#badge img{display:block;height:100%}
.signoff{font-family:'Kaushan Script',cursive;font-size:${big(54, 46)};line-height:1.05;color:${theme.kicker};text-shadow:0 ${px(3)} ${px(10)} rgb(0 0 0/${theme.dark ? ".5" : ".15"});${tall ? `text-align:right;max-width:${px(560)}` : ""}}
.signoff.small{font-size:${px(44)};color:${theme.accent};text-shadow:none}
.platewrap{display:flex;flex-direction:column;align-items:${mode === "wide" ? "flex-start" : "center"};${mode === "large" ? "flex:1;min-width:0" : ""}}
.plate{position:relative;max-width:100%;padding:${px(16)} ${px(46)} ${px(d.text ? 40 : 22)};border-radius:${px(44)};background:${theme.band};border:${px(5)} solid #fff;box-shadow:0 0 0 ${px(7)} ${theme.accent},0 ${px(16)} ${px(34)} rgb(0 0 0/.4);text-align:center}
.pk{font-family:'Kaushan Script',cursive;font-size:${px(sizes.kicker)};line-height:1.15;color:${theme.plateKicker ?? "#fff1d6"}}
h1{font-family:'Lilita One',sans-serif;font-weight:400;font-size:${px(sizes.title)};line-height:.98;letter-spacing:.005em;text-wrap:balance;filter:drop-shadow(0 ${px(5)} 0 rgb(0 0 0/.45)) drop-shadow(0 ${px(10)} ${px(14)} rgb(0 0 0/.35))}
h1 span{${gradientTitle ? `background:${plateTitle};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${plateTitle}`}}
.riborow{display:flex;align-items:center;gap:${px(20)};margin-top:${px(-26)};position:relative;${mode === "wide" ? `padding-left:${px(30)}` : ""}}
.ribbon{filter:drop-shadow(0 ${px(6)} ${px(10)} rgb(0 0 0/.35))}
.ribbon span{display:inline-block;font-weight:700;font-size:${px(sizes.ribbon)};line-height:1.2;padding:.42em 1.5em;background:${theme.ribbon};color:${theme.ribbonInk};clip-path:polygon(0 0,100% 0,calc(100% - .7em) 50%,100% 100%,0 100%,.7em 50%);white-space:nowrap}
.cta{font-weight:800;font-size:${px(sizes.cta)};line-height:1;padding:.62em 1.2em;border-radius:999px;background:${theme.cta};color:${theme.ctaInk};border:${px(3)} solid #fff;box-shadow:0 ${px(8)} ${px(18)} rgb(0 0 0/.35);white-space:nowrap}
.features{display:flex;align-items:center;justify-content:space-evenly;gap:${px(10)};padding:${px(14)} ${px(18)};border-radius:${px(26)};background:${theme.dark ? "rgb(0 0 0/.5)" : "rgb(255 255 255/.9)"};box-shadow:0 ${px(8)} ${px(22)} rgb(0 0 0/.25);${mode === "wide" ? "align-self:stretch" : ""}}
.f{display:flex;align-items:center;gap:${px(12)};font-weight:700;font-size:${px(sizes.feature)};line-height:1.15;color:${ink}}
${tall ? `.f{flex-direction:column;gap:${px(8)};text-align:center;font-size:${px(23)}}` : ""}
.f b{flex:none;display:grid;place-items:center;width:${px(sizes.circle)};height:${px(sizes.circle)};border-radius:50%;background:${theme.band};box-shadow:0 0 0 ${px(3)} ${theme.accent}}
.frule{flex:none;width:${px(2)};align-self:stretch;margin:${px(6)} 0;background:${theme.accent};opacity:.7}
.burst{position:absolute;right:${px(mode === "wide" ? 10 : 0)};top:${px(mode === "wide" ? 10 : 0)};width:${big(220, 190)};aspect-ratio:1;z-index:5;transform:rotate(-8deg);filter:drop-shadow(0 ${px(10)} ${px(16)} rgb(0 0 0/.4))}
.burst::before{content:"";position:absolute;inset:0;background:#ffd23f;clip-path:${STAR}}
.burst::after{content:"";position:absolute;inset:${px(9)};background:linear-gradient(180deg,#e8212f,#a40d19);clip-path:${STAR}}
.burst div{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center}
.burst small{font-weight:800;font-style:italic;font-size:${big(30, 26)};line-height:1}
.burst strong{font-family:'Lilita One',sans-serif;font-weight:400;font-size:${big(78, 66)};line-height:1;color:#ffe24d;filter:drop-shadow(0 ${px(3)} 0 rgb(0 0 0/.35))}
#band{position:absolute;left:0;right:0;bottom:0;${bandH ? `height:${bandH};` : ""}display:flex;align-items:center;${mode === "tall" ? `flex-direction:column;justify-content:center;gap:${px(14)};padding:${px(22)} ${px(30)} ${px(26)};` : `justify-content:space-evenly;padding:0 ${px(30)};`}background:${theme.band};border-top:${px(5)} solid ${theme.accent};box-shadow:0 ${px(-8)} ${px(24)} rgb(0 0 0/.3);color:#fff;white-space:nowrap}
#band .rule{flex:none;width:${px(2)};height:56%;background:${theme.accent};opacity:.6}
.deliver{display:flex;align-items:center;gap:${px(mode === "short" ? 14 : 18)}}
.deliver div{display:flex;flex-direction:column;line-height:1.02}
.deliver em{font-weight:700;font-style:italic;font-size:${big(34, 24)};color:#fff}
.deliver strong{font-weight:900;font-style:italic;font-size:${big(56, 36)};color:${theme.accent};letter-spacing:-.01em}
.phone{display:flex;align-items:center;gap:${px(14)};font-weight:800;font-size:${big(54, 38)};letter-spacing:-.01em}
.wa{display:grid;place-items:center;border-radius:50%;background:#25a244;box-shadow:0 0 0 ${px(3)} #fff}
.pill{padding:${px(8)} ${px(40)} ${px(8)} ${px(12)};border-radius:999px;background:${theme.cta};color:${theme.ctaInk};box-shadow:0 0 0 ${px(4)} #fff}
.addr,.free{display:flex;align-items:center;gap:${px(12)};font-weight:600;font-size:${px(22)};line-height:1.25}
</style></head><body>
<img id="scene" src="${scene.src}" alt="">
<div id="shade"></div>
<div id="products"></div>
${body}
<script>const P=${JSON.stringify(data).replace(/</g, "\\u003c")};
${PLACE_FULL}</script></body></html>`;
}

/** Runs in a full poster: fits the scene so its table meets the products, then stands them in a tight group. */
const PLACE_FULL = `
const load = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error("An image didn't load")); }));
(async () => {
  try {
    await document.fonts.load("80px 'Kaushan Script'");
    await document.fonts.load("80px 'Lilita One'");
    await document.fonts.load("800 40px Poppins");
    await document.fonts.load("italic 900 40px Poppins");
    await document.fonts.ready;
    const scene = document.getElementById("scene");
    await load(scene);
    const stageBox = document.getElementById("stage").getBoundingClientRect();
    const stage = { top: stageBox.top, bottom: stageBox.bottom, left: stageBox.left, width: stageBox.width };
    if (P.mode === "wide") {
      // Wide banners: the products start after the widest line of words, so nothing covers the button
      const words = [...document.querySelectorAll("#col .plate, #col .riborow > *, #col .features")].reduce((r, el) => Math.max(r, el.getBoundingClientRect().right), 0);
      const left = Math.max(stageBox.left, words + P.W * 0.025);
      stage.width = stageBox.right - left;
      stage.left = left;
    }
    const floor = stage.bottom - P.H * 0.012;

    // The scene covers the picture, with its table line as close to the products' floor as it can be
    const k = Math.max(P.W / scene.naturalWidth, P.H / scene.naturalHeight) * P.zoom;
    const sw = scene.naturalWidth * k, sh = scene.naturalHeight * k;
    const sx = (P.W - sw) * P.focusX;
    const sy = Math.min(0, Math.max(P.H - sh, floor - P.table * sh));
    Object.assign(scene.style, { left: sx + "px", top: sy + "px", width: sw + "px", height: sh + "px" });

    // Shade the scene where the words sit, so they stay readable
    const v = P.veil, f = (floor / P.H) * 100;
    document.getElementById("shade").style.background = P.mode === "wide"
      ? "linear-gradient(90deg,rgb(" + v + "/.78) 0%,rgb(" + v + "/.5) 38%,rgb(" + v + "/0) 52%)"
      : "linear-gradient(180deg,rgb(" + v + "/.6) 0%,rgb(" + v + "/0) 16%,rgb(" + v + "/0) " + (f - 4) + "%,rgb(" + v + "/.9) " + (f + 7) + "%)";

    const box = document.getElementById("products");
    const imgs = await Promise.all(P.products.map(async (p) => {
      const img = new Image();
      img.src = p.src;
      img.className = "product";
      await load(img);
      return { img, ...p };
    }));
    if (imgs.length) {
      const tall = (floor - stage.top) * P.tallest;
      const sizes = imgs.map((p) => ({ h: tall * p.h, w: (tall * p.h * p.img.naturalWidth) / p.img.naturalHeight }));
      const gaps = imgs.slice(1).reduce((t, p) => t + p.gap * tall, 0);
      const total = sizes.reduce((t, z) => t + z.w, 0) + gaps;
      const fitk = Math.min(1, stage.width / total);
      let x = stage.left + (stage.width - total * fitk) / 2;
      const mid = (imgs.length - 1) / 2;
      imgs.forEach((p, i) => {
        if (i) x += p.gap * tall * fitk;
        const w = sizes[i].w * fitk, h = sizes[i].h * fitk;
        const z = String(100 - Math.round(Math.abs(i - mid) * 10));
        const shadow = document.createElement("div");
        shadow.className = "contact";
        Object.assign(shadow.style, { left: x + w * 0.06 + "px", top: floor - w * 0.06 + "px", width: w * 0.88 + "px", height: w * 0.12 + "px", zIndex: z });
        box.append(shadow);
        Object.assign(p.img.style, { left: x + "px", top: floor - h + "px", width: w + "px", height: h + "px", zIndex: z });
        box.append(p.img);
        x += w;
      });
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    document.title = "ready";
  } catch (e) {
    document.body.textContent = e.message;
    document.title = "failed";
  }
})();
`;
