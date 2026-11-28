// Builds transparent brand marks from the supplied logo (white background JPEG).
import sharp from "sharp";
const src = "public/brand/logo-full.jpg";
const meta = await sharp(src).metadata();
console.log(meta.width, meta.height);
async function knockout(region, out, color, mask) {
  const { data, info } = await sharp(src).extract(region).raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += info.channels, j += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const x = (j / 4) % info.width, y = Math.floor(j / 4 / info.width);
    const masked = mask && mask.some((m) => x >= m[0] && x < m[2] && y >= m[1] && y < m[3]);
    const a = masked ? 0 : Math.max(0, Math.min(255, (245 - lum) * 1.6));
    const c = color ?? [r, g, b];
    px[j] = color ? c[0] : Math.min(255, r * 0.9); px[j + 1] = color ? c[1] : g * 0.9; px[j + 2] = color ? c[2] : b; px[j + 3] = a;
  }
  await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } }).trim().png().toFile(out);
}
const horse = { left: 60, top: 228, width: 800, height: 630 };
const horseMask = [[0, 0, 250, 200], [0, 0, 330, 120], [740, 0, 800, 40]];
await knockout(horse, "public/brand/mark.png", undefined, horseMask);
await knockout(horse, "public/brand/mark-white.png", [255, 255, 255], horseMask);
await knockout({ left: 0, top: 0, width: meta.width, height: meta.height }, "public/brand/logo.png");
await knockout({ left: 0, top: 0, width: meta.width, height: meta.height }, "public/brand/logo-white.png", [255, 255, 255]);
// favicon / app icon
await sharp({ create: { width: 512, height: 512, channels: 4, background: "#ffffff" } })
  .composite([{ input: await sharp("public/brand/mark.png").resize(420, 420, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(), gravity: "center" }])
  .png().toFile("src/app/icon.png");
