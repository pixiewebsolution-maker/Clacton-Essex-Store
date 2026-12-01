import { z } from "zod";
import { delivery } from "./site";
import { UK_PHONE, UK_POSTCODE } from "./uk";
import { round2 } from "./utils";

/** Shared by the checkout form (client) and /api/checkout (server). */

export const checkoutSchema = z
  .object({
    firstName: z.string().trim().min(1, "Please enter your first name").max(60),
    lastName: z.string().trim().min(1, "Please enter your last name").max(60),
    email: z.email("Enter a valid email address"),
    phone: z.string().trim().regex(UK_PHONE, "Enter a UK phone number"),
    method: z.enum(["delivery", "collection"]),
    address1: z.string().trim().max(120).optional().default(""),
    address2: z.string().trim().max(120).optional().default(""),
    city: z.string().trim().max(60).optional().default(""),
    postcode: z.string().trim().max(10).optional().default(""),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a day"),
    slot: z.string().min(1, "Choose a time slot"),
    payment: z.enum(["card", "cod", "store"]),
    /** The total the customer saw. If ours is different, they check the new one before ordering. */
    expectedTotal: z.number().nonnegative(),
    notes: z.string().trim().max(500).optional().default(""),
    items: z
      .array(z.object({
          id: z.number().int().positive(),
          quantity: z.number().int().min(1).max(200),
          option: z.string().max(60).nullish(),
        }))
      .min(1, "Your basket is empty")
      .max(100),
  })
  .superRefine((v, ctx) => {
    if (v.method === "delivery") {
      if (!v.address1) ctx.addIssue({ code: "custom", path: ["address1"], message: "Enter your street address" });
      if (!v.city) ctx.addIssue({ code: "custom", path: ["city"], message: "Enter your town" });
      const pc = v.postcode.toUpperCase().replace(/\s+/g, "");
      if (!UK_POSTCODE.test(pc)) ctx.addIssue({ code: "custom", path: ["postcode"], message: "Enter a valid UK postcode" });
      else if (!delivery.areas.some((a) => pc.startsWith(a)))
        ctx.addIssue({ code: "custom", path: ["postcode"], message: "Sorry, we don't deliver there yet. Choose click and collect." });
      if (v.payment === "store") ctx.addIssue({ code: "custom", path: ["payment"], message: "Pay in store is only for collection" });
    }
    if (v.method === "collection" && v.payment === "cod")
      ctx.addIssue({ code: "custom", path: ["payment"], message: "Choose card or pay in store for collection" });
  });

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

export function shippingCost(method: "delivery" | "collection", subtotal: number) {
  if (method === "collection") return 0;
  return subtotal >= delivery.freeThreshold ? 0 : delivery.fee;
}

export function totals(method: "delivery" | "collection", subtotal: number) {
  const shipping = shippingCost(method, subtotal);
  return { subtotal: round2(subtotal), shipping, total: round2(subtotal + shipping) };
}

export const PAYMENT_LABELS = {
  card: "Card / Apple Pay / Google Pay",
  cod: "Cash or card on delivery",
  store: "Pay in store on collection",
} as const;

/** Next N available days (skips today when lead time requires it). Computed on the client. */
export function upcomingDays(count = 6) {
  const days: { value: string; day: string; date: string }[] = [];
  const d = new Date();
  d.setDate(d.getDate() + delivery.leadDays);
  for (let i = 0; i < count; i++) {
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    days.push({
      value,
      day: d.toLocaleDateString("en-GB", { weekday: "short" }),
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    });
    d.setDate(d.getDate() + 1);
  }
  return days;
}
