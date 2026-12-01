import "server-only";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { connection, type NextRequest } from "next/server";
import { cache } from "react";
import type { z } from "zod";
import type { BulkPricing } from "./wholesale";

/**
 * Wholesale accounts, stored in WordPress by wordpress/clacton-wholesale.php.
 *
 * Only this server talks to the plugin, using a shared secret. The browser holds a random session
 * token in a cookie that scripts can't read, and WordPress checks that token and the customer's
 * approval on every request. Nothing here is cached between visitors.
 */
const SESSION_COOKIE = "ces_wholesale";
/** Readable by the browser. It only says "ask the server for prices" and gives no access by itself. */
const HINT_COOKIE = "ces_wholesale_on";

export interface WholesaleSession {
  customer: { id: number; name: string; company: string };
  pricing: BulkPricing;
}

function config() {
  const base = process.env.WOOCOMMERCE_URL?.replace(/\/$/, "");
  const secret = process.env.WHOLESALE_API_SECRET ?? "";
  return base && secret.length >= 32 ? { base, secret } : null;
}

export const wholesaleConfigured = () => config() !== null;

interface PluginReply<T> {
  ok: boolean;
  status: number;
  data: T | null;
  code?: string;
  message?: string;
}

export async function callPlugin<T = { ok: boolean }>(route: string, body: Record<string, unknown>): Promise<PluginReply<T>> {
  const c = config();
  if (!c) return { ok: false, status: 503, data: null, code: "not_configured" };
  try {
    const res = await fetch(`${c.base}/wp-json/ces-wholesale/v1/${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "x-ces-key": c.secret },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "error", // never forward the secret to another address
      signal: AbortSignal.timeout(10_000),
    });
    const json = await res.json();
    return res.ok
      ? { ok: true, status: res.status, data: json as T }
      : { ok: false, status: res.status, data: null, code: json?.code, message: json?.message };
  } catch (err) {
    unstable_rethrow(err); // Next.js uses some errors internally
    console.error(`Wholesale plugin "${route}" failed:`, err instanceof Error ? err.message : err);
    return { ok: false, status: 502, data: null, code: "unavailable" };
  }
}

/* ------------------------------------------------------------------ */
/* Session                                                             */
/* ------------------------------------------------------------------ */
async function readSessionCookie() {
  const value = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const match = /^(\d{1,12})\.([A-Za-z0-9]{20,100})$/.exec(value);
  return match ? { userId: Number(match[1]), token: match[2] } : null;
}

/** The approved, logged-in wholesale customer, or null. Any doubt or error means null, so normal prices. */
export const getWholesaleSession = cache(async (): Promise<WholesaleSession | null> => {
  await connection(); // only ever check a real visit, never a page prepared in advance
  const session = await readSessionCookie();
  if (!session) return null;
  const reply = await callPlugin<WholesaleSession>("session", session);
  return reply.ok ? reply.data : null;
});

const cookieOptions = (maxAge: number) => ({
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge,
});

export async function startSession(userId: number, token: string, maxAge: number) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `${userId}.${token}`, { ...cookieOptions(maxAge), httpOnly: true });
  jar.set(HINT_COOKIE, "1", cookieOptions(maxAge));
}

export async function clearSessionCookies() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(HINT_COOKIE);
}

export async function endSession() {
  const session = await readSessionCookie();
  if (session) await callPlugin("logout", session);
  await clearSessionCookies();
}

/* ------------------------------------------------------------------ */
/* Requests from the browser                                           */
/* ------------------------------------------------------------------ */
export function privateJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

/** Blocks other websites from submitting these forms in a visitor's browser. */
function fromThisSite(request: NextRequest) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (request.headers.get("x-forwarded-host") ?? request.headers.get("host"));
  } catch {
    return false;
  }
}

/**
 * The visitor's address, used only to limit repeated attempts. Uses the value added by the host
 * (x-real-ip, or the last x-forwarded-for entry), because visitors can fake earlier entries.
 */
export function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").at(-1);
  return (request.headers.get("x-real-ip") ?? forwarded ?? "").trim().slice(0, 45);
}

/** Checks where the request came from and its fields. Returns a ready-made error response if either fails. */
export async function readForm<S extends z.ZodType>(
  request: NextRequest,
  schema: S,
): Promise<{ data: z.output<S>; error?: undefined } | { data?: undefined; error: Response }> {
  if (!fromThisSite(request) || !request.headers.get("content-type")?.startsWith("application/json")) {
    return { error: privateJson({ error: "This request isn't allowed." }, 403) };
  }
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 10_000) return { error: privateJson({ error: "This request is too large." }, 413) };
    body = JSON.parse(text);
  } catch {
    return { error: privateJson({ error: "Invalid request" }, 400) };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(({ path, message }) => ({ path, message }));
    return { error: privateJson({ error: "Please check your details.", issues }, 422) };
  }
  return { data: parsed.data };
}

export const isSameSite = fromThisSite;

/** Turns a plugin error into a message that's safe to show. */
export function pluginError(reply: PluginReply<unknown>) {
  if (reply.code === "not_configured") {
    return privateJson({ error: "Wholesale accounts aren't available online yet. Please call or message us." }, 503);
  }
  const shown = ["rate_limited", "wrong_details", "not_approved", "weak_password", "bad_link", "invalid"];
  if (reply.code && shown.includes(reply.code) && reply.message) {
    return privateJson({ error: reply.message, code: reply.code }, reply.status);
  }
  return privateJson({ error: "Something went wrong. Please try again, or call us." }, 502);
}
