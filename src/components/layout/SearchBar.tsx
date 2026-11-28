"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { ProductImage } from "@/components/product/ProductImage";

const SUGGESTIONS = ["Matta rice", "Banana chips", "Puttu podi", "Coconut oil", "Pickle", "Sambar powder"];

/** Instant search with keyboard navigation; Enter goes to the full results page. */
export function SearchBar({ className, autoFocus, onNavigate }: { className?: string; autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = await res.json();
        setResults(data.items);
        setTotal(data.total);
        setActive(-1);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  const submit = (term = q) => {
    if (term.trim()) go(`/shop?q=${encodeURIComponent(term.trim())}`);
  };

  const showResults = open && q.trim().length >= 2;
  const showSuggestions = open && q.trim().length < 2;

  return (
    <div ref={boxRef} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && results[active]) go(`/product/${results[active].slug}`);
          else submit();
        }}
        className="flex h-11 items-center rounded-lg border border-line bg-white pl-4 transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100"
      >
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, -1));
            } else if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search for rice, spices, snacks, fish..."
          aria-label="Search products"
          aria-expanded={showResults}
          aria-controls={listId}
          aria-autocomplete="list"
          role="combobox"
          className="h-full min-w-0 flex-1 bg-transparent pr-2 text-sm font-medium placeholder:text-muted/80 focus:outline-none"
        />
        {loading && <Loader2 className="mr-2 size-4 animate-spin text-muted" />}
        {q && !loading && (
          <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="mr-1 rounded-md p-1.5 text-muted hover:bg-surface">
            <X className="size-4" />
          </button>
        )}
        <button type="submit" aria-label="Search" className="grid h-full w-12 shrink-0 place-items-center rounded-r-lg text-brand-600 transition hover:bg-brand-50">
          <Search className="size-5" />
        </button>
      </form>

      {(showResults || showSuggestions) && (
        <div className="absolute inset-x-0 top-[calc(100%+6px)] z-50 animate-fade overflow-hidden rounded-xl border border-line bg-white shadow-pop [animation-duration:0.2s]">
          {showSuggestions && (
            <div className="p-4">
              <p className="mb-2.5 text-sm font-bold text-ink">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => submit(s)} className="chip h-9 text-[13px]">
                    <Search className="size-3 text-muted" /> {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {showResults && (
            <>
              <ul id={listId} role="listbox" className="max-h-[60vh] overflow-y-auto py-2">
                {results.length === 0 && !loading && (
                  <li className="px-4 py-6 text-center text-sm text-muted">No products match {`"${q}"`}. Try a brand name or a simpler word.</li>
                )}
                {results.map((p, i) => (
                  <li key={p.id} role="option" aria-selected={i === active}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className={cn("flex items-center gap-3 px-4 py-2.5 transition hover:bg-brand-50", i === active && "bg-brand-50")}
                    >
                      <ProductImage src={p.image} alt="" category={p.categories[0]} className="size-12 shrink-0 rounded-lg [&_svg]:size-6" sizes="48px" />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 text-sm font-semibold">{p.name}</span>
                        <span className="text-xs text-muted">{p.size}</span>
                      </span>
                      <span className={cn("text-sm font-bold", p.regularPrice ? "text-sale" : "text-ink")}>{formatPrice(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {total > results.length && (
                <button onClick={() => submit()} className="w-full border-t border-line bg-surface px-4 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50">
                  See all {total} results for {`"${q}"`}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
