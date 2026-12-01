"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared by the main links and the Shop menu button: a thin green line slides in underneath. */
export const navLinkClass = (active: boolean) =>
  cn(
    "relative px-1.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors hover:text-brand-500 xl:px-2.5 xl:text-[16px]",
    "after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:origin-left after:bg-brand-500 after:transition-transform after:duration-300 hover:after:scale-x-100 xl:after:inset-x-2.5",
    active ? "text-brand-500 after:scale-x-100" : "text-ink after:scale-x-0",
  );

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const active = usePathname().startsWith(href);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={navLinkClass(active)}>
      {children}
    </Link>
  );
}
