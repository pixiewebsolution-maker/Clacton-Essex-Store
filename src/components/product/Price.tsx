import { cn, formatPrice } from "@/lib/utils";

export function Price({ price, regularPrice, size = "md", className }: { price: number; regularPrice: number | null; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <div className={cn("flex items-baseline gap-2", className)}>
      <span className={cn("font-bold text-ink", size === "sm" && "text-[16.5px]", size === "md" && "text-lg", size === "lg" && "text-3xl")}>{formatPrice(price)}</span>
      {regularPrice && <span className={cn("font-medium text-muted line-through", size === "lg" ? "text-lg" : "text-sm")}>{formatPrice(regularPrice)}</span>}
    </div>
  );
}
