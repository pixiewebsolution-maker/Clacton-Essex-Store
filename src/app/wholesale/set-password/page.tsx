import type { Metadata } from "next";
import { AccountCard } from "@/components/wholesale/AccountCard";
import { SetPasswordForm } from "@/components/wholesale/AccountForms";

export const metadata: Metadata = { title: "Set your password", robots: { index: false }, referrer: "no-referrer" };

export default function SetPasswordPage() {
  return (
    <AccountCard title="Set your password" text="Choose a password for your wholesale account.">
      <SetPasswordForm />
    </AccountCard>
  );
}
