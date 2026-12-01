import type { NextRequest } from "next/server";
import { applicationSchema } from "@/lib/wholesale-form";
import { callPlugin, clientIp, pluginError, privateJson, readForm, wholesaleConfigured } from "@/lib/wholesale-server";

export async function POST(request: NextRequest) {
  const { data, error } = await readForm(request, applicationSchema);
  if (error) return error;

  const { website, otherDelivery, ...fields } = data;
  // Bots get the normal reply, but nothing is saved.
  if (website) return privateJson({ ok: true });

  // While developing without WordPress, show the success screen without saving anything.
  if (!wholesaleConfigured() && process.env.NODE_ENV !== "production") return privateJson({ ok: true, demo: true });

  if (!otherDelivery) {
    fields.delivery_address1 = fields.delivery_address2 = fields.delivery_city = fields.delivery_postcode = "";
  }
  const reply = await callPlugin("apply", {
    ...fields,
    vat: fields.vat.replace(/\s+/g, "").toUpperCase(),
    postcode: fields.postcode.toUpperCase(),
    delivery_postcode: fields.delivery_postcode.toUpperCase(),
    ip: clientIp(request),
  });
  return reply.ok ? privateJson({ ok: true }) : pluginError(reply);
}
