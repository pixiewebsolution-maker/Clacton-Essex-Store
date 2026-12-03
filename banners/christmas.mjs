/**
 * Christmas artwork for the festive banners: a decorated tree, Santa with his sack, a pile of gifts and falling
 * snow. Everything is drawn here as vector art, so there are no licences to check and it stays sharp at any size.
 * Each function returns an <svg> that fills the box it's placed in.
 */

/** The same "random" numbers every time, so a banner only changes when its design does. */
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n) => Math.round(n * 10) / 10;

/** A five-pointed star centred on (x, y). */
function star(x, y, outer, inner) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? inner : outer;
    pts.push(`${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))}`);
  }
  return pts.join(" ");
}

/** One layer of branches: a soft cone with rounded branch tips along the bottom. */
function tier(cx, top, bottom, w, sag = 16) {
  const n = Math.max(4, Math.round(w / 42));
  const step = (2 * w) / n;
  const edge = (x) => bottom + sag * (1 - ((x - cx) / w) ** 2);
  let d = `M${cx},${top} C${r1(cx - w * 0.22)},${r1(top + (bottom - top) * 0.35)} ${r1(cx - w * 0.7)},${r1(bottom - (bottom - top) * 0.18)} ${r1(cx - w)},${r1(edge(cx - w))}`;
  for (let i = 0; i < n; i++) {
    const a = cx - w + i * step;
    const b = a + step;
    d += ` Q${r1(a + step / 2)},${r1(edge(a + step / 2) + step * 0.55)} ${r1(b)},${r1(edge(b))}`;
  }
  d += ` C${r1(cx + w * 0.7)},${r1(bottom - (bottom - top) * 0.18)} ${r1(cx + w * 0.22)},${r1(top + (bottom - top) * 0.35)} ${cx},${top}Z`;
  // Snow resting along the branch tips
  let snow = "";
  for (let i = 0; i < n; i++) {
    const a = cx - w + i * step;
    const m = a + step / 2;
    const y = edge(m) + step * 0.12;
    snow += `M${r1(a + step * 0.12)},${r1(edge(a) + 1)} Q${r1(m)},${r1(y - step * 0.32)} ${r1(a + step * 0.88)},${r1(edge(a + step) + 1)} Q${r1(m)},${r1(y - step * 0.08)} ${r1(a + step * 0.12)},${r1(edge(a) + 1)}Z `;
  }
  return { d, snow, edge };
}

/** A decorated Christmas tree with lights, baubles and a gold star. viewBox 600 x 900, standing on y = 880. */
export function tree(id = "t") {
  const cx = 300;
  const tiers = [
    [96, 250, 118],
    [168, 390, 172],
    [270, 530, 222],
    [385, 675, 266],
    [515, 815, 300],
  ];
  const parts = tiers.map(([top, bottom, w]) => ({ top, bottom, w, ...tier(cx, top, bottom, w) }));

  // Strings of lights draped across each layer
  const colours = ["#ffd66b", "#fff4cf", "#ff6b5a", "#ffd66b", "#8fd3ff", "#fff4cf"];
  let strings = "";
  let bulbs = "";
  let glows = "";
  let k = 0;
  parts.forEach(({ top, bottom, w }, i) => {
    if (i === 0) return;
    const y0 = bottom - (bottom - top) * 0.62;
    const x0 = cx - w * 0.52;
    const x1 = cx + w * 0.78;
    const y1 = bottom - (bottom - top) * 0.2;
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + 34;
    strings += `<path d="M${r1(x0)},${r1(y0)} Q${r1(mx)},${r1(my + 30)} ${r1(x1)},${r1(y1)}" />`;
    const count = 5 + i;
    for (let j = 0; j <= count; j++) {
      const t = j / count;
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (my + 30) + t * t * y1;
      const c = colours[k++ % colours.length];
      glows += `<circle cx="${r1(x)}" cy="${r1(y)}" r="17" fill="${c}" />`;
      bulbs += `<circle cx="${r1(x)}" cy="${r1(y)}" r="6.5" fill="${c}" /><circle cx="${r1(x - 2)}" cy="${r1(y - 2)}" r="2.2" fill="#fff" />`;
    }
  });

  // Baubles hung between the lights: [x, y, radius, colour]
  const balls = [
    [262, 215, 15, "red"],
    [345, 330, 17, "gold"],
    [228, 350, 16, "silver"],
    [300, 455, 19, "red"],
    [170, 478, 17, "gold"],
    [412, 492, 17, "silver"],
    [236, 610, 20, "gold"],
    [372, 622, 19, "red"],
    [128, 640, 17, "red"],
    [468, 655, 17, "gold"],
    [300, 755, 21, "silver"],
    [182, 778, 20, "red"],
    [420, 785, 20, "red"],
    [80, 790, 17, "gold"],
    [528, 800, 17, "silver"],
  ];
  const paint = { red: ["#ff5a5f", "#c8102e", "#7a0718"], gold: ["#ffe7a0", "#e3a724", "#8a5a08"], silver: ["#ffffff", "#d9e2e6", "#7d8d96"] };
  const baubles = balls
    .map(
      ([x, y, r, c]) =>
        `<line x1="${x}" y1="${y - r - 10}" x2="${x}" y2="${y - r}" stroke="#d8b25a" stroke-width="2" />` +
        `<rect x="${x - r * 0.32}" y="${y - r - 4}" width="${r1(r * 0.64)}" height="7" rx="2" fill="#c9a24a" />` +
        `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-${c})" />` +
        `<ellipse cx="${r1(x - r * 0.35)}" cy="${r1(y - r * 0.38)}" rx="${r1(r * 0.28)}" ry="${r1(r * 0.18)}" fill="#fff" opacity=".75" transform="rotate(-30 ${r1(x - r * 0.35)} ${r1(y - r * 0.38)})" />`,
    )
    .join("");

  const grad = (name, [a, b, c]) =>
    `<radialGradient id="${id}-${name}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;

  // Drawn from the bottom layer up, so each layer overlaps the one below
  const layers = [...parts]
    .reverse()
    .map(
      ({ d, snow }) =>
        `<path d="${d}" fill="#06261a" opacity=".45" transform="translate(0 16)" /><path d="${d}" fill="url(#${id}-leaf)" /><path d="${d}" fill="url(#${id}-shade)" /><path d="${snow}" fill="url(#${id}-snow)" />`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" preserveAspectRatio="xMidYMax meet">
<defs>
<linearGradient id="${id}-leaf" x1="0" x2="1"><stop offset="0" stop-color="#3fae6c"/><stop offset=".5" stop-color="#23854f"/><stop offset="1" stop-color="#145f39"/></linearGradient>
<linearGradient id="${id}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#03200f" stop-opacity=".28"/></linearGradient>
<linearGradient id="${id}-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7e6ee"/></linearGradient>
<linearGradient id="${id}-trunk" x1="0" x2="1"><stop offset="0" stop-color="#7a4d2b"/><stop offset="1" stop-color="#4a2c16"/></linearGradient>
<linearGradient id="${id}-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#f4c542"/><stop offset="1" stop-color="#c88a12"/></linearGradient>
${grad("red", paint.red)}${grad("gold", paint.gold)}${grad("silver", paint.silver)}
<filter id="${id}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<radialGradient id="${id}-halo"><stop offset="0" stop-color="#ffd66b" stop-opacity=".7"/><stop offset=".45" stop-color="#ffd66b" stop-opacity=".25"/><stop offset="1" stop-color="#ffd66b" stop-opacity="0"/></radialGradient>
</defs>
<rect x="268" y="790" width="64" height="92" rx="6" fill="url(#${id}-trunk)" />
${layers}
<g fill="none" stroke="#3a2a12" stroke-width="2.4" opacity=".75">${strings}</g>
<g filter="url(#${id}-blur)" opacity=".7">${glows}</g>
${bulbs}
${baubles}
<circle cx="${cx}" cy="80" r="78" fill="url(#${id}-halo)" />
<polygon points="${star(cx, 80, 58, 24)}" fill="url(#${id}-gold)" stroke="#b07a0c" stroke-width="3" stroke-linejoin="round" />
<polygon points="${star(cx - 4, 74, 24, 10)}" fill="#fff6d0" opacity=".7" />
</svg>`;
}

/** Santa waving, with his sack of presents beside him. viewBox 520 x 820, standing on y = 812. */
export function santa(id = "s") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 820" preserveAspectRatio="xMidYMax meet">
<defs>
<linearGradient id="${id}-coat" x1="0" x2="1"><stop offset="0" stop-color="#e3333d"/><stop offset=".55" stop-color="#c81e2b"/><stop offset="1" stop-color="#94101c"/></linearGradient>
<linearGradient id="${id}-arm" x1="0" x2="1"><stop offset="0" stop-color="#d82a35"/><stop offset="1" stop-color="#a51420"/></linearGradient>
<linearGradient id="${id}-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe7ec"/></linearGradient>
<radialGradient id="${id}-face" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffd9bf"/><stop offset="1" stop-color="#eeb08c"/></radialGradient>
<linearGradient id="${id}-sack" x1="0" x2="1"><stop offset="0" stop-color="#b9824a"/><stop offset="1" stop-color="#7c5128"/></linearGradient>
<linearGradient id="${id}-boot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3e"/><stop offset="1" stop-color="#121214"/></linearGradient>
<linearGradient id="${id}-buckle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset="1" stop-color="#d39b1f"/></linearGradient>
<clipPath id="${id}-body"><path d="M118,350 C150,318 310,318 342,350 C392,420 402,520 392,600 C388,640 380,680 372,712 L88,712 C80,680 72,640 68,600 C58,520 68,420 118,350Z"/></clipPath>
</defs>

<!-- Sack, behind his right hand -->
<path d="M378,590 C352,640 330,720 350,790 C360,812 488,814 500,790 C518,720 490,640 456,590 C440,572 394,572 378,590Z" fill="url(#${id}-sack)" />
<path d="M392,640 C380,690 378,740 392,786" fill="none" stroke="#6a421f" stroke-width="5" opacity=".5" stroke-linecap="round" />
<rect x="372" y="526" width="64" height="64" rx="5" fill="#d0202e" transform="rotate(-12 404 558)" />
<rect x="398" y="526" width="14" height="64" fill="#f4c542" transform="rotate(-12 404 558)" />
<rect x="420" y="540" width="56" height="54" rx="5" fill="#f2f6f4" transform="rotate(10 448 567)" />
<rect x="442" y="540" width="12" height="54" fill="#c8102e" transform="rotate(10 448 567)" />
<path d="M376,588 C400,604 436,604 460,588 L456,606 C434,620 400,620 380,606Z" fill="#6f4520" />
<path d="M384,596 C404,608 432,608 452,596" fill="none" stroke="#e8d9b0" stroke-width="7" stroke-linecap="round" />

<!-- Boots -->
<path d="M160,742 L232,742 L234,800 C234,810 228,814 218,814 L130,814 C112,814 108,796 124,788 C140,780 156,778 160,770Z" fill="url(#${id}-boot)" />
<path d="M246,742 L318,742 L318,770 C322,778 338,780 354,788 C370,796 366,814 348,814 L260,814 C250,814 244,810 244,800Z" fill="url(#${id}-boot)" />
<rect x="150" y="718" width="92" height="34" rx="16" fill="url(#${id}-fur)" />
<rect x="238" y="718" width="92" height="34" rx="16" fill="url(#${id}-fur)" />

<!-- Coat, belt and fur trim -->
<path d="M118,350 C150,318 310,318 342,350 C392,420 402,520 392,600 C388,640 380,680 372,712 L88,712 C80,680 72,640 68,600 C58,520 68,420 118,350Z" fill="url(#${id}-coat)" />
<g clip-path="url(#${id}-body)">
<rect x="210" y="300" width="40" height="420" fill="url(#${id}-fur)" />
<rect x="40" y="566" width="400" height="46" fill="#1b1b1e" />
<rect x="40" y="568" width="400" height="6" fill="#3d3d42" />
</g>
<rect x="194" y="556" width="72" height="66" rx="10" fill="url(#${id}-buckle)" />
<rect x="212" y="572" width="36" height="34" rx="5" fill="#1b1b1e" />
<path d="M84,690 C70,690 66,722 84,728 C120,738 340,738 376,728 C394,722 390,690 376,690 C330,700 130,700 84,690Z" fill="url(#${id}-fur)" />
<circle cx="230" cy="458" r="7" fill="#1b1b1e" opacity=".85" />
<circle cx="230" cy="516" r="7" fill="#1b1b1e" opacity=".85" />
<circle cx="230" cy="654" r="7" fill="#1b1b1e" opacity=".85" />

<!-- Waving arm -->
<path d="M132,372 C96,330 70,270 58,212" fill="none" stroke="url(#${id}-arm)" stroke-width="74" stroke-linecap="round" />
<rect x="14" y="196" width="88" height="34" rx="17" fill="url(#${id}-fur)" transform="rotate(-14 58 213)" />
<ellipse cx="96" cy="164" rx="15" ry="25" fill="#ffffff" stroke="#c9d3d9" stroke-width="3" transform="rotate(28 96 164)" />
<path d="M34,200 C22,170 24,130 46,114 C64,102 88,110 94,132 C100,156 96,182 86,202Z" fill="#ffffff" stroke="#c9d3d9" stroke-width="3" stroke-linejoin="round" />
<path d="M52,124 L54,150 M68,120 L68,148" fill="none" stroke="#c9d3d9" stroke-width="3" stroke-linecap="round" />

<!-- Arm resting on the sack -->
<path d="M330,372 C364,420 384,500 392,560" fill="none" stroke="url(#${id}-arm)" stroke-width="74" stroke-linecap="round" />
<rect x="350" y="556" width="88" height="34" rx="17" fill="url(#${id}-fur)" transform="rotate(8 394 573)" />
<ellipse cx="398" cy="604" rx="40" ry="30" fill="#ffffff" stroke="#c9d3d9" stroke-width="3" />

<!-- Head -->
<circle cx="157" cy="242" r="16" fill="#eeb08c" />
<circle cx="303" cy="242" r="16" fill="#eeb08c" />
<circle cx="230" cy="236" r="76" fill="url(#${id}-face)" />
<path d="M144,262 C140,330 156,400 190,438 C204,452 214,446 222,458 C228,466 236,466 242,458 C250,446 262,452 274,438 C304,400 320,330 316,262 C300,300 272,312 230,312 C188,312 160,300 144,262Z" fill="url(#${id}-fur)" />
<path d="M168,330 C176,380 192,412 206,428 M292,330 C284,380 268,412 254,428 M230,330 L230,440" fill="none" stroke="#c8d3da" stroke-width="3" stroke-linecap="round" opacity=".7" />
<circle cx="188" cy="254" r="17" fill="#f08a84" opacity=".5" />
<circle cx="272" cy="254" r="17" fill="#f08a84" opacity=".5" />
<path d="M210,312 C218,326 242,326 250,312 C244,318 216,318 210,312Z" fill="#8f2a2a" />
<path d="M230,276 C214,268 190,268 176,282 C166,292 168,306 158,310 C176,316 200,306 212,296 C220,290 226,290 230,292 C234,290 240,290 248,296 C260,306 284,316 302,310 C292,306 294,292 284,282 C270,268 246,268 230,276Z" fill="#ffffff" stroke="#d3dce1" stroke-width="2.5" />
<circle cx="230" cy="264" r="17" fill="#e8907a" />
<circle cx="225" cy="258" r="5" fill="#ffd2c4" opacity=".8" />
<ellipse cx="202" cy="232" rx="8" ry="10" fill="#2a1c15" />
<ellipse cx="258" cy="232" rx="8" ry="10" fill="#2a1c15" />
<circle cx="205" cy="228" r="3" fill="#fff" />
<circle cx="261" cy="228" r="3" fill="#fff" />
<path d="M182,212 C192,200 212,200 220,210 M240,210 C248,200 268,200 278,212" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" />

<!-- Hat -->
<path d="M158,182 C160,100 222,52 300,64 C350,72 382,104 392,150 C362,124 330,120 312,182Z" fill="url(#${id}-coat)" />
<path d="M300,64 C350,72 382,104 392,150 C370,130 346,120 330,122 C330,100 318,78 300,64Z" fill="#8f0f1a" opacity=".35" />
<circle cx="394" cy="158" r="30" fill="url(#${id}-fur)" />
<rect x="142" y="160" width="176" height="44" rx="22" fill="url(#${id}-fur)" />
</svg>`;
}

/** One wrapped present: a box with a lid, ribbon and bow. */
function present(x, base, w, h, box, ribbon, tilt = 0) {
  const y = base - h;
  const lid = Math.max(18, h * 0.2);
  const band = Math.max(14, w * 0.13);
  const cx = x + w / 2;
  const bow = w * 0.26;
  return `<g transform="rotate(${tilt} ${cx} ${base})">
<rect x="${x}" y="${y + lid * 0.6}" width="${w}" height="${h - lid * 0.6}" rx="5" fill="${box}" />
<rect x="${x + w * 0.78}" y="${y + lid * 0.6}" width="${w * 0.22}" height="${h - lid * 0.6}" rx="4" fill="#000" opacity=".16" />
<rect x="${cx - band / 2}" y="${y}" width="${band}" height="${h}" fill="${ribbon}" />
<rect x="${x - 8}" y="${y}" width="${w + 16}" height="${lid}" rx="5" fill="${box}" />
<rect x="${x - 8}" y="${y + lid - 6}" width="${w + 16}" height="6" fill="#000" opacity=".14" />
<rect x="${cx - band / 2}" y="${y}" width="${band}" height="${lid}" fill="${ribbon}" />
<path d="M${cx},${y} C${cx - bow * 1.4},${y - bow * 1.1} ${cx - bow * 1.6},${y + bow * 0.2} ${cx},${y} C${cx + bow * 1.6},${y + bow * 0.2} ${cx + bow * 1.4},${y - bow * 1.1} ${cx},${y}Z" fill="${ribbon}" stroke="#000" stroke-opacity=".12" stroke-width="2" />
<circle cx="${cx}" cy="${y - 2}" r="${band * 0.5}" fill="${ribbon}" />
</g>`;
}

/** A small pile of presents. viewBox 440 x 300, resting on y = 296. */
export function gifts() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 300" preserveAspectRatio="xMidYMax meet">
${present(20, 296, 190, 150, "#d0202e", "#f4c542")}
${present(232, 296, 150, 110, "#f4c542", "#c8102e", 3)}
${present(62, 146, 120, 92, "#f3f6f4", "#c8102e", -4)}
${present(330, 296, 94, 70, "#ffffff", "#1f7a4a")}
</svg>`;
}

/**
 * Falling snow across the whole picture, thinner behind the text so the words stay clear.
 * `text` is the text box ({x, y, w, h}) or null.
 */
export function snow(W, H, text, seed = 7) {
  const next = random(seed);
  const count = Math.round((W * H) / 7000);
  let flakes = "";
  let soft = "";
  for (let i = 0; i < count; i++) {
    const x = next() * W;
    const y = next() * H;
    const inText = text && x > text.x - 40 && x < text.x + text.w + 40 && y > text.y - 30 && y < text.y + text.h + 30;
    if (inText) continue;
    const big = next() < 0.12;
    const r = big ? 6 + next() * 7 : 1.6 + next() * 3.6;
    const o = big ? 0.18 + next() * 0.2 : 0.45 + next() * 0.5;
    if (big) soft += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" opacity="${r1(o * 100) / 100}" />`;
    else flakes += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" opacity="${r1(o * 100) / 100}" />`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><filter id="snow-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<g fill="#ffffff" filter="url(#snow-soft)">${soft}</g>
<g fill="#ffffff">${flakes}</g>
</svg>`;
}
