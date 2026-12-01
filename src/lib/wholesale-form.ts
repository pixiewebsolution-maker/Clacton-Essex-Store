import { z } from "zod";
import { UK_PHONE, UK_POSTCODE, UK_VAT } from "./uk";

/** Shared by the wholesale forms (browser) and /api/wholesale (server). WordPress checks the fields again. */
export const MIN_PASSWORD = 10;

const required = (message: string, max: number) => z.string().trim().min(1, message).max(max, "This is too long");
const optional = (max: number) => z.string().trim().max(max, "This is too long").optional().default("");
const postcode = (v: string) => UK_POSTCODE.test(v.replace(/\s+/g, ""));

export const applicationSchema = z
  .object({
    business: required("Enter your business name", 120),
    address1: required("Enter your business address", 120),
    address2: optional(120),
    city: required("Enter your town or city", 60),
    postcode: required("Enter your postcode", 10).refine(postcode, "Enter a valid UK postcode"),
    vat: optional(20).refine((v) => !v || UK_VAT.test(v.replace(/\s+/g, "")), "Enter a valid UK VAT number, or leave this empty"),
    name: required("Enter your name", 100),
    position: optional(80),
    email: z.email("Enter a valid email address").max(100),
    phone: z.string().trim().regex(UK_PHONE, "Enter a UK phone number"),
    otherDelivery: z.boolean().optional().default(false),
    delivery_address1: optional(120),
    delivery_address2: optional(120),
    delivery_city: optional(60),
    delivery_postcode: optional(10),
    declaration: z.boolean().refine((v) => v, "Please tick this box to apply"),
    /** Hidden from people. Only bots fill it in. */
    website: z.string().max(200).optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (!v.otherDelivery) return;
    const add = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (!v.delivery_address1) add("delivery_address1", "Enter the delivery address");
    if (!v.delivery_city) add("delivery_city", "Enter the town or city");
    if (!postcode(v.delivery_postcode)) add("delivery_postcode", "Enter a valid UK postcode");
  });

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationData = z.output<typeof applicationSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").max(100),
  password: z.string().min(1, "Enter your password").max(200),
});

export const forgotSchema = z.object({ email: z.email("Enter a valid email address").max(100) });

export const passwordSchema = z.object({
  login: z.string().min(1).max(100),
  key: z.string().min(1).max(100),
  password: z.string().min(MIN_PASSWORD, `Use at least ${MIN_PASSWORD} characters`).max(200),
});
