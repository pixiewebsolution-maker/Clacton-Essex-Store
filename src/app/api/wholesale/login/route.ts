import type { NextRequest } from "next/server";
import { loginSchema } from "@/lib/wholesale-form";
import { callPlugin, clientIp, endSession, pluginError, privateJson, readForm, startSession } from "@/lib/wholesale-server";

export async function POST(request: NextRequest) {
  const { data, error } = await readForm(request, loginSchema);
  if (error) return error;

  const reply = await callPlugin<{ userId: number; token: string; maxAge: number }>("login", { ...data, ip: clientIp(request) });
  if (!reply.ok || !reply.data) return pluginError(reply);

  await endSession(); // end any earlier session in this browser
  await startSession(reply.data.userId, reply.data.token, reply.data.maxAge);
  return privateJson({ ok: true });
}
