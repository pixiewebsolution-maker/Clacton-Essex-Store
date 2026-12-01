import type { NextRequest } from "next/server";
import { forgotSchema } from "@/lib/wholesale-form";
import { callPlugin, clientIp, pluginError, privateJson, readForm } from "@/lib/wholesale-server";

export async function POST(request: NextRequest) {
  const { data, error } = await readForm(request, forgotSchema);
  if (error) return error;
  const reply = await callPlugin("forgot", { ...data, ip: clientIp(request) });
  return reply.ok ? privateJson({ ok: true }) : pluginError(reply);
}
