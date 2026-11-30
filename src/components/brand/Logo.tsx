import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ variant = "dark", className }: { variant?: "dark" | "light"; className?: string }) {
  const light = variant === "light";
  return (
    <Link href="/" aria-label="Clacton Essex Store's home" className={cn("flex shrink-0 items-center gap-2", className)}>
      <Image src={light ? "/brand/mark-white.png" : "/brand/mark.png"} alt="" width={60} height={47} priority className="h-9 w-auto sm:h-10" />
      <span className="leading-none whitespace-nowrap">
        <span className={cn("block text-[18.5px] font-bold sm:text-lg", light ? "text-white" : "text-ink")}>Clacton Essex</span>
        <span className={cn("mt-0.5 block text-xs font-bold", light ? "text-brand-200" : "text-brand-600")}>Store&apos;s Ltd</span>
      </span>
    </Link>
  );
}
