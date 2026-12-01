import type { Metadata } from "next";
import Link from "next/link";
import { AccountCard } from "@/components/wholesale/AccountCard";
import { ForgotPasswordForm } from "@/components/wholesale/AccountForms";

export const metadata: Metadata = { title: "Get a password link", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AccountCard
      title="Get a password link"
      text="Enter your wholesale account email and we'll send you a link to set a new password."
      footer={
        <Link href="/wholesale/login" className="font-bold text-brand-600 hover:underline">
          Back to login
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AccountCard>
  );
}
