import type { NextRequest } from "next/server";
import { endSession, isSameSite, privateJson } from "@/lib/wholesale-server";

export async function POST(request: NextRequest) {
  if (!isSameSite(request)) return privateJson({ error: "This request isn't allowed." }, 403);
  await endSession();
  return privateJson({ ok: true });
}
