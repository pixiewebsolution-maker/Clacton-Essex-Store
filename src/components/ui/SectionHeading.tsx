import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  href,
  linkLabel = "View All",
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
    <div className={cn("mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3", className)}>
      <h2 className="text-2xl font-bold text-ink sm:text-[28px]">{title}</h2>
      {children}
      {href && (
        <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700">
          {linkLabel}
          <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
