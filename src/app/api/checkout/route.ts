import type { NextRequest } from "next/server";
import { checkoutSchema, PAYMENT_LABELS, totals } from "@/lib/checkout";
import { getProductsForCheckout } from "@/lib/catalog";
import { addDays, checkUseBy } from "@/lib/product-dates";
import { delivery, site } from "@/lib/site";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { wooCreateOrder, wooOrdersEnabled, wooEnabled } from "@/lib/woocommerce";
import { ukDate } from "@/lib/today";
import { formatPrice, round2 } from "@/lib/utils";
import { lineTotal, unitPrice, wholesaleTier } from "@/lib/wholesale";
import { getWholesaleSession } from "@/lib/wholesale-server";

/**
 * Creates the order. Prices are always recalculated here from the catalogue:
 * the browser only sends product IDs and quantities.
 * Bulk discounts also need an approved wholesale customer, checked with WordPress for every order.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Please check your details", issues: parsed.error.issues }, { status: 422 });
  }
  const data = parsed.data;

  // Re-price & stock-check from the source of truth
  const products = await getProductsForCheckout(data.items.map((i) => i.id));
  const problems: string[] = [];
  // Food must arrive or be collected by its use by date
  const earliest = addDays(ukDate(), delivery.leadDays);
  const lines = data.items.flatMap((item) => {
    const p = products.find((x) => x.id === item.id);
    if (!p) {
      problems.push("An item in your basket is no longer available.");
      return [];
    }
    if (!p.inStock) problems.push(`${p.name} is out of stock.`);
    const useBy = checkUseBy(p.name, p.dates, data.date, earliest);
    if (useBy) problems.push(useBy);
    // Sized products (footwear) must be ordered in a size we actually list
    if (p.sizes?.length && !p.sizes.includes(item.option ?? "")) problems.push(`Please choose a size for ${p.name}.`);
    return [{ product: p, quantity: item.quantity, option: p.sizes?.length ? (item.option ?? null) : null }];
  });
  // Stock is shared between sizes of the same product, so check the combined quantity
  for (const p of products) {
    const wanted = lines.filter((l) => l.product.id === p.id).reduce((n, l) => n + l.quantity, 0);
    if (p.inStock && p.stock !== null && wanted > p.stock) problems.push(`Only ${p.stock} × ${p.name} available.`);
  }
  if (problems.length) return Response.json({ error: problems.join(" "), problems }, { status: 409 });

  const wholesale = await getWholesaleSession();
  const pricing = wholesale?.pricing ?? null;
  const subtotal = round2(lines.reduce((n, l) => n + lineTotal(l.product, l.quantity, pricing), 0));
  if (data.method === "delivery" && subtotal < delivery.minimumOrder) {
    return Response.json({ error: `Minimum order for delivery is ${formatPrice(delivery.minimumOrder)}.` }, { status: 422 });
  }
  const { shipping, total } = totals(data.method, subtotal);
  if (Math.abs(total - data.expectedTotal) >= 0.005) {
    return Response.json(
      {
        error: `Your total is now ${formatPrice(total)}. Please check your order, then place it again.`,
        prices: products.map(({ id, price, regularPrice }) => ({ id, price, regularPrice })),
      },
      { status: 409, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  if (data.payment === "card" && !stripeEnabled && wooEnabled) {
    return Response.json({ error: "Card payments are not available yet. Please choose another payment method." }, { status: 422 });
  }

  const origin = request.nextUrl.origin;
  const isCard = data.payment === "card";

  // 1. Create the order in WooCommerce (or a demo reference while WordPress isn't connected)
  let orderId: number | null = null;
  let orderNumber = `DEMO-${Date.now().toString(36).toUpperCase()}`;
  let orderKey = "";

  if (wooOrdersEnabled) {
    const address = {
      first_name: data.firstName,
      last_name: data.lastName,
      address_1: data.method === "delivery" ? data.address1 : "",
      address_2: data.method === "delivery" ? data.address2 : "",
      city: data.method === "delivery" ? data.city : "",
      postcode: data.method === "delivery" ? data.postcode.toUpperCase() : "",
      country: "GB",
    };
    try {
      const order = await wooCreateOrder({
        ...(wholesale ? { customer_id: wholesale.customer.id } : {}),
        payment_method: data.payment === "card" ? "stripe" : data.payment === "cod" ? "cod" : "pay_in_store",
        payment_method_title: PAYMENT_LABELS[data.payment],
        set_paid: false,
        status: isCard ? "pending" : "processing",
        billing: { ...address, email: data.email, phone: data.phone },
        shipping: address,
        line_items: lines.map((l) => ({
          product_id: l.product.id,
          quantity: l.quantity,
          ...(wholesaleTier(l.product, l.quantity, pricing)
            ? {
                subtotal: round2(l.product.price * l.quantity).toFixed(2),
                total: lineTotal(l.product, l.quantity, pricing).toFixed(2),
              }
            : {}),
          ...(l.option ? { meta_data: [{ key: "Size", value: l.option }] } : {}),
        })),
        shipping_lines: [
          {
            method_id: data.method === "delivery" ? "flat_rate" : "local_pickup",
            method_title: data.method === "delivery" ? "Local delivery" : "Click & collect",
            total: shipping.toFixed(2),
          },
        ],
        customer_note: data.notes,
        meta_data: [
          { key: "_fulfilment_method", value: data.method },
          { key: "_fulfilment_date", value: data.date },
          { key: "_fulfilment_slot", value: data.slot },
          { key: "_created_via_storefront", value: "nextjs" },
          ...(wholesale ? [{ key: "_ces_wholesale_order", value: "yes" }] : []),
        ],
      });
      orderId = order.id;
      orderNumber = order.number;
      orderKey = order.order_key;
    } catch (err) {
      console.error(err);
      return Response.json({ error: "We couldn't place your order just now. Please try again or call us." }, { status: 502 });
    }
  }

  const successUrl = `${origin}/checkout/success?order=${encodeURIComponent(orderNumber)}&method=${data.method}&payment=${data.payment}`;

  // 2. Card → Stripe Checkout (hosted, PCI-compliant, Apple/Google Pay included)
  if (isCard && stripeEnabled) {
    try {
      const session = await stripe().checkout.sessions.create({
        mode: "payment",
        currency: "gbp",
        customer_email: data.email,
        client_reference_id: orderId ? String(orderId) : orderNumber,
        line_items: [
          ...lines.map((l) => ({
            quantity: l.quantity,
            price_data: {
              currency: "gbp",
              unit_amount: Math.round(unitPrice(l.product, l.quantity, pricing) * 100),
              product_data: {
                name: l.option ? `${l.product.name} (${l.option})` : l.product.name,
                // Stripe needs absolute image URLs
                ...(l.product.image?.startsWith("https://") ? { images: [l.product.image] } : {}),
              },
            },
          })),
          ...(shipping > 0
            ? [{ quantity: 1, price_data: { currency: "gbp", unit_amount: Math.round(shipping * 100), product_data: { name: "Local delivery" } } }]
            : []),
        ],
        metadata: { wooOrderId: orderId ? String(orderId) : "", orderNumber, orderKey },
        payment_intent_data: { description: `${site.name} order ${orderNumber}` },
        success_url: `${successUrl}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout?cancelled=1`,
      });
      return Response.json({ redirect: session.url, orderNumber, total });
    } catch (err) {
      console.error(err);
      return Response.json({ error: "Payment could not be started. Please try again." }, { status: 502 });
    }
  }

  return Response.json({ redirect: successUrl, orderNumber, total, demo: !wooOrdersEnabled });
}
