import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Label, input and error message. */
export function Field({
  label,
  optional,
  error,
  children,
  className,
}: {
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[15px] font-semibold text-ink">
        {label}
        {optional && <span className="font-medium text-muted"> (optional)</span>}
      </span>
      {children}
      {error && (
        <span role="alert" className="mt-1 block text-xs font-medium text-sale">
          {error}
        </span>
      )}
    </label>
  );
}
