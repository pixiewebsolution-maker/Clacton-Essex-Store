import type { Metadata } from "next";
import Link from "next/link";
import { AccountCard } from "@/components/wholesale/AccountCard";
import { LoginForm } from "@/components/wholesale/AccountForms";

export const metadata: Metadata = { title: "Wholesale login", robots: { index: false } };

export default function WholesaleLoginPage() {
  return (
    <AccountCard
      title="Wholesale login"
      text="Log in to see your bulk prices."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/wholesale#apply" className="font-bold text-brand-600 hover:underline">
            Apply for one
          </Link>
        </>
      }
    >
      <LoginForm />
    </AccountCard>
  );
}
