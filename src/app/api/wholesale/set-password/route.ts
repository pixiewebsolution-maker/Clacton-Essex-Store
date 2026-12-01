import type { NextRequest } from "next/server";
import { passwordSchema } from "@/lib/wholesale-form";
import { callPlugin, clearSessionCookies, clientIp, pluginError, privateJson, readForm } from "@/lib/wholesale-server";

export async function POST(request: NextRequest) {
  const { data, error } = await readForm(request, passwordSchema);
  if (error) return error;
  const reply = await callPlugin("set-password", { ...data, ip: clientIp(request) });
  if (!reply.ok) return pluginError(reply);
  await clearSessionCookies(); // a new password ends every existing session
  return privateJson({ ok: true });
}
