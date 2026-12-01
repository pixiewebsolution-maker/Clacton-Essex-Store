export interface FormReply {
  ok: boolean;
  demo?: boolean;
  error?: string;
  code?: string;
  issues?: { path: PropertyKey[]; message: string }[];
}

/** Sends a wholesale form to our own server. Always resolves, with a message ready to show if it failed. */
export async function postForm(route: string, body: unknown = {}): Promise<FormReply> {
  try {
    const res = await fetch(`/api/wholesale/${route}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    return res.ok ? { ...json, ok: true } : { error: "Something went wrong. Please try again.", ...json, ok: false };
  } catch {
    return { ok: false, error: "We couldn't connect. Check your internet connection and try again." };
  }
}
