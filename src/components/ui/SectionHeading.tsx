import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  href,
  linkLabel = "View all",
  className,
  children,
}: {
  title: ReactNode;
  href?: string;
  linkLabel?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}>
      <h2 className="section-title text-[32px] leading-[1.1] text-balance text-ink sm:text-[46px]">{title}</h2>
      {children}
      {href && (
        <Link href={href} className="group inline-flex items-center gap-1.5 pb-1.5 text-base font-semibold text-brand-500 hover:text-brand-700">
          {linkLabel}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
