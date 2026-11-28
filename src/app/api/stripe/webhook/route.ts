import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { wooOrdersEnabled, wooUpdateOrder } from "@/lib/woocommerce";

/** Marks the WooCommerce order as paid once Stripe confirms the payment. */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Webhook not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.wooOrderId;
    if (session.payment_status === "paid" && orderId && wooOrdersEnabled) {
      await wooUpdateOrder(orderId, {
        set_paid: true,
        status: "processing",
        transaction_id: typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? ""),
      });
    }
  }

  if (event.type === "checkout.session.expired") {
    const orderId = (event.data.object as Stripe.Checkout.Session).metadata?.wooOrderId;
    if (orderId && wooOrdersEnabled) await wooUpdateOrder(orderId, { status: "cancelled" });
  }

  return Response.json({ received: true });
}
