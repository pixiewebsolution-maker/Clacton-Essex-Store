"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { Field } from "@/components/ui/Field";
import { MIN_PASSWORD } from "@/lib/wholesale-form";
import { useWholesale } from "@/store/wholesale";
import { postForm } from "./post";

function Problem({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-sale/10 px-4 py-3 text-sm font-semibold text-sale">
      {children}
    </p>
  );
}

function Submit({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={busy} className="btn-primary h-12 w-full text-base">
      {busy && <Loader2 className="size-5 animate-spin" />}
      {children}
    </button>
  );
}

/** Runs one request at a time and keeps track of any error. */
function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const run = async (route: string, body: unknown) => {
    setBusy(true);
    setProblem(null);
    const reply = await postForm(route, body);
    setBusy(false);
    if (!reply.ok) setProblem(reply.issues?.[0]?.message ?? reply.error ?? "Something went wrong. Please try again.");
    return reply.ok;
  };
  return { busy, problem, setProblem, run };
}

export function LoginForm() {
  const router = useRouter();
  const refresh = useWholesale((s) => s.refresh);
  const { busy, problem, run } = useSubmit();

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!(await run("login", { email: form.get("email"), password: form.get("password") }))) return;
    await refresh();
    router.push("/wholesale");
    router.refresh();
  };

  return (
    // method="post" keeps the password out of the address bar if JavaScript hasn't loaded yet
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <Field label="Email">
        <input name="email" type="email" required autoComplete="username" className="input" />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required autoComplete="current-password" className="input" />
      </Field>
      {problem && <Problem>{problem}</Problem>}
      <Submit busy={busy}>Log in</Submit>
      <p className="text-center text-sm">
        <Link href="/wholesale/forgot-password" className="font-bold text-brand-600 hover:underline">
          Forgotten your password?
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { busy, problem, run } = useSubmit();
  const [done, setDone] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await run("forgot", { email: new FormData(e.currentTarget).get("email") })) setDone(true);
  };

  if (done) {
    return (
      <p role="status" className="rounded-xl bg-brand-50 p-5">
        If that email has an approved wholesale account, we&apos;ll send it a link to set a new password. Check your junk folder if it
        doesn&apos;t arrive.
      </p>
    );
  }
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <Field label="Email">
        <input name="email" type="email" required autoComplete="username" className="input" />
      </Field>
      {problem && <Problem>{problem}</Problem>}
      <Submit busy={busy}>Email me a link</Submit>
    </form>
  );
}

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export function SetPasswordForm() {
  // The key comes after the # in the link, so it's never sent to a server as part of the page address.
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => null,
  );
  const { busy, problem, setProblem, run } = useSubmit();
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div role="status" className="space-y-5">
        <p className="rounded-xl bg-brand-50 p-5">Your password has been saved. You can now log in.</p>
        <Link href="/wholesale/login" className="btn-primary h-12 w-full text-base">
          Log in
        </Link>
      </div>
    );
  }
  if (hash === null) return <div className="h-52 animate-pulse rounded-xl bg-surface" />;

  const params = new URLSearchParams(hash.slice(1));
  const key = params.get("key");
  const login = params.get("login");
  if (!key || !login) {
    return (
      <div className="space-y-5">
        <p>This link is incomplete. Open the full link from your email, or ask for a new one.</p>
        <Link href="/wholesale/forgot-password" className="btn-primary h-12 w-full text-base">
          Get a new link
        </Link>
      </div>
    );
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password !== form.get("again")) return setProblem("The passwords don't match.");
    if (!(await run("set-password", { key, login, password }))) return;
    setDone(true);
    await useWholesale.getState().refresh();
    window.history.replaceState(null, "", window.location.pathname); // remove the used key from the address
  };

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="username" autoComplete="username" value={login} readOnly />
      <Field label={`New password (at least ${MIN_PASSWORD} characters)`}>
        <input name="password" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" className="input" />
      </Field>
      <Field label="Enter it again">
        <input name="again" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" className="input" />
      </Field>
      {problem && <Problem>{problem}</Problem>}
      <Submit busy={busy}>Save password</Submit>
      <p className="text-center text-sm">
        <Link href="/wholesale/forgot-password" className="font-bold text-brand-600 hover:underline">
          Get a new link
        </Link>
      </p>
    </form>
  );
}

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const refresh = useWholesale((s) => s.refresh);
  const { busy, problem, run } = useSubmit();
  return (
    <>
      <button
        type="button"
        disabled={busy}
        className={className}
        onClick={async () => {
          if (!(await run("logout", {}))) return;
          await refresh();
          router.refresh();
        }}
      >
        Log out
      </button>
      {problem && <span role="alert" className="block text-sm">{problem}</span>}
    </>
  );
}
