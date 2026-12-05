import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";

/**
 * Cache invalidation endpoint for WordPress.
 *
 * Accepts either:
 *  - WooCommerce webhooks (Product created/updated/deleted) signed with WOOCOMMERCE_WEBHOOK_SECRET, or
 *  - the bundled mu-plugin / manual calls with header `x-revalidate-secret: REVALIDATE_SECRET`
 *    and an optional JSON body { "tags": ["products", "post:my-slug"] }.
 */
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

const ALLOWED = /^(products|categories|brands|posts|settings|offers|product:[\w-]+|post:[\w-]+)$/;

export async function POST(request: NextRequest) {
  const raw = await request.text();
  const wooSig = request.headers.get("x-wc-webhook-signature");
  const secretHeader = request.headers.get("x-revalidate-secret");

  let tags: string[] = [];

  if (wooSig) {
    const secret = process.env.WOOCOMMERCE_WEBHOOK_SECRET;
    if (!secret) return Response.json({ ok: false }, { status: 500 });
    const expected = createHmac("sha256", secret).update(raw).digest("base64");
    if (!safeEqual(wooSig, expected)) return Response.json({ ok: false }, { status: 401 });
    // WooCommerce sends a form-encoded ping when the webhook is first saved
    if (raw.startsWith("webhook_id=")) return Response.json({ ok: true, ping: true });
    tags = ["products", "categories"];
    try {
      const body = JSON.parse(raw) as { slug?: string };
      if (body.slug) tags.push(`product:${body.slug}`);
    } catch {
      /* ignore */
    }
  } else if (secretHeader && process.env.REVALIDATE_SECRET && safeEqual(secretHeader, process.env.REVALIDATE_SECRET)) {
    try {
      const body = raw ? (JSON.parse(raw) as { tags?: string[] }) : {};
      tags = (body.tags ?? ["products", "categories", "posts"]).filter((t) => ALLOWED.test(t));
    } catch {
      tags = ["products", "categories", "posts"];
    }
  } else {
    return Response.json({ ok: false }, { status: 401 });
  }

  for (const tag of tags) revalidateTag(tag, "max");
  return Response.json({ ok: true, revalidated: tags, now: Date.now() });
}
