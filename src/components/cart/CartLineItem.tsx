"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartLine } from "@/lib/types";
import { useCart } from "@/store/cart";
import { cn, formatPrice } from "@/lib/utils";
import { ProductImage } from "@/components/product/ProductImage";

export function CartLineItem({ line, compact, onNavigate }: { line: CartLine; compact?: boolean; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  return (
    <li className="flex gap-3.5 py-4">
      <Link href={`/product/${line.slug}`} onClick={onNavigate} className="shrink-0">
        <ProductImage
          src={line.image}
          alt={line.name}
          category={line.category}
          sizes="96px"
          className={cn("rounded-lg border border-line/60 [&_svg]:size-8", compact ? "size-20" : "size-24")}
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex gap-2">
          <Link href={`/product/${line.slug}`} onClick={onNavigate} className="line-clamp-2 flex-1 text-[14px] leading-snug font-semibold hover:text-brand-600">
            {line.name}
          </Link>
          <button onClick={() => remove(line.id)} aria-label={`Remove ${line.name}`} className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-sale/10 hover:text-sale">
            <Trash2 className="size-4" />
          </button>
        </div>
        <p className="mt-0.5 text-xs text-muted">
          {line.size ? `${line.size}, ` : ""}
          {formatPrice(line.price)} each
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex h-9 items-center rounded-lg border border-line bg-white">
            <button onClick={() => setQuantity(line.id, line.quantity - 1)} aria-label="Decrease" className="grid size-9 place-items-center rounded-lg hover:bg-surface">
              <Minus className="size-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-bold tabular-nums">{line.quantity}</span>
            <button
              onClick={() => setQuantity(line.id, line.quantity + 1)}
              disabled={line.maxQuantity !== null && line.quantity >= line.maxQuantity}
              aria-label="Increase"
              className="grid size-9 place-items-center rounded-lg hover:bg-surface disabled:opacity-30"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <span className="text-[15px] font-bold tabular-nums">{formatPrice(line.price * line.quantity)}</span>
        </div>
      </div>
    </li>
  );
}
