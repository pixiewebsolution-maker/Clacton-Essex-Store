import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The shop's full logo, exactly as supplied. Set its height with `className`, and only use it on white. */
export function Logo({ className, eager }: { className?: string; eager?: boolean }) {
  return (
    <Link href="/" aria-label="Clacton Essex Store's home" className="block shrink-0">
      <Image src="/brand/clacton-logo.png" alt="" width={1058} height={1237} sizes="120px" loading={eager ? "eager" : "lazy"} className={cn("h-20 w-auto", className)} />
    </Link>
  );
}
