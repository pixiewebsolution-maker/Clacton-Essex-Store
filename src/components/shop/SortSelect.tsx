"use client";

import { useRouter } from "next/navigation";
import { ArrowDownUp } from "lucide-react";
import { useTransition } from "react";
import type { SortOption } from "@/lib/query";
import type { SortKey } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SortSelect({ value, options, hrefs }: { value: SortKey; options: SortOption[]; hrefs: Record<string, string> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className={cn("relative flex items-center", pending && "opacity-60")}>
      <span className="sr-only">Sort products</span>
      <ArrowDownUp className="pointer-events-none absolute left-3.5 size-4 text-muted" />
      <select
        value={value}
        onChange={(e) => start(() => router.push(hrefs[e.target.value], { scroll: false }))}
        className="h-10 appearance-none rounded-lg border border-line bg-white pr-9 pl-10 text-sm font-semibold text-ink transition hover:border-brand-300 focus:border-brand-400 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute right-3.5 size-4 fill-muted">
        <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" className="stroke-muted" />
      </svg>
    </label>
  );
}
