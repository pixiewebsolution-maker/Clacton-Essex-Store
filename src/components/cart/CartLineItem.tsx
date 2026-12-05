"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartLine } from "@/lib/types";
import { dealShortLabel } from "@/lib/combos";
import { nextWholesaleTier, unitPrice } from "@/lib/wholesale";
import { MAX_PER_LINE, useCart } from "@/store/cart";
import { useBulkPricing } from "@/store/wholesale";
import { cn, formatPrice } from "@/lib/utils";
import { ProductImage } from "@/components/product/ProductImage";
import { useBasketPrice } from "@/components/combos/ComboProvider";

export function CartLineItem({ line, compact, onNavigate }: { line: CartLine; compact?: boolean; onNavigate?: () => void }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const pricing = useBulkPricing();
  const priced = useBasketPrice(useCart((s) => s.lines)).lines[line.key];
  const offer = priced?.offer ?? null;
  const tier = priced?.tier ?? null;
  // Products in a combo offer don't get bulk discounts as well
  const next = offer ? null : nextWholesaleTier(line, line.quantity, pricing);
  const max = line.maxQuantity ?? MAX_PER_LINE;
  const unit = offer ? line.price : unitPrice(line, line.quantity, pricing);
  const total = priced?.total ?? line.price * line.quantity;

  return (
    <li className="flex gap-3.5 py-4">
      <Link href={`/product/${line.slug}`} onClick={onNavigate} className="shrink-0">
        <ProductImage
          src={line.image}
          alt={line.name}
          category={line.category}
          sizes="96px"
          className={cn("rounded-lg border border-line [&_svg]:size-8", compact ? "size-20" : "size-24")}
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex gap-2">
          <Link href={`/product/${line.slug}`} onClick={onNavigate} className="line-clamp-2 flex-1 text-[16px] leading-snug font-bold hover:text-brand-600">
            {line.name}
          </Link>
          <button
            onClick={() => remove(line.key)}
            aria-label={`Remove ${line.name}`}
            className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-sale/10 hover:text-sale"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
        <p className="mt-0.5 text-xs font-semibold text-muted">
          {line.option && <span className="text-ink">{line.option}, </span>}
          {tier && <span className="mr-1 line-through">{formatPrice(line.price)}</span>}
          <span className={tier ? "text-brand-600" : undefined}>{formatPrice(unit)} each</span>
        </p>
        {tier && <p className="mt-0.5 text-xs font-bold text-brand-600">Bulk saving of {tier.off}% applied</p>}
        {offer && (
          <p className="mt-1 text-xs font-semibold">
            <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-brand-700">{dealShortLabel(offer.deal)}</span>
          </p>
        )}
        {next && next.min <= max && next.min - line.quantity <= 6 && (
          <p className="mt-0.5 text-xs font-semibold text-muted">
            Add {next.min - line.quantity} more to save {next.off}%
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex h-9 items-center rounded-lg border border-line bg-white">
            <button onClick={() => setQuantity(line.key, line.quantity - 1)} aria-label="Remove one" className="grid size-9 place-items-center rounded-lg hover:bg-surface">
              <Minus className="size-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-bold tabular-nums">{line.quantity}</span>
            <button
              onClick={() => setQuantity(line.key, line.quantity + 1)}
              disabled={line.quantity >= max}
              aria-label="Add one more"
              className="grid size-9 place-items-center rounded-lg hover:bg-surface disabled:opacity-30"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <span className="text-right tabular-nums">
            {priced && priced.saving > 0 && <span className="mr-1.5 text-xs font-semibold text-muted line-through">{formatPrice(priced.full)}</span>}
            <span className="text-[17px] font-bold">{formatPrice(total)}</span>
          </span>
        </div>
      </div>
    </li>
  );
}
