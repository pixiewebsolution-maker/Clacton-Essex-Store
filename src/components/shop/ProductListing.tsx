import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, PackageSearch, X } from "lucide-react";
import { getCategories, getProducts } from "@/lib/catalog";
import { categoryMeta } from "@/lib/category-meta";
import { hrefWith, parseQuery, SORT_OPTIONS, type SearchParams } from "@/lib/query";
import type { ProductQuery } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProductCard } from "@/components/product/ProductCard";
import { SortSelect } from "./SortSelect";
import { FilterSheet } from "./FilterSheet";
import { Reveal } from "@/components/ui/Reveal";

interface Props {
  path: string;
  searchParams: SearchParams;
  base?: ProductQuery;
  activeCategory?: string;
}

export async function ProductListing({ path, searchParams, base = {}, activeCategory }: Props) {
  const query = parseQuery(searchParams, base);
  const [result, categories] = await Promise.all([getProducts(query), getCategories()]);
  const { items, total, page, totalPages } = result;

  const sortHrefs = Object.fromEntries(SORT_OPTIONS.map((o) => [o.value, hrefWith(path, searchParams, { sort: o.value === "popular" ? null : o.value })]));
  const activeFilters = [
    query.search && !base.search && { label: `"${query.search}"`, href: hrefWith(path, searchParams, { q: null }) },
    searchParams.stock === "1" && { label: "In stock", href: hrefWith(path, searchParams, { stock: null }) },
    searchParams.deals === "1" && !base.deals && { label: "On offer", href: hrefWith(path, searchParams, { deals: null }) },
  ].filter(Boolean) as { label: string; href: string }[];

  const carry = (href: string) => {
    // keep the search term when switching category
    return query.search && !base.search ? `${href}?q=${encodeURIComponent(query.search)}` : href;
  };

  const sidebar = (
    <div className="space-y-7">
      <div>
        <p className="mb-3 text-xs font-bold text-muted">Categories</p>
        <ul className="space-y-0.5">
          <li>
            <Link
              href={carry("/shop")}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2 text-[14px] font-medium transition",
                !activeCategory && path === "/shop" ? "bg-brand-500 text-white" : "hover:bg-brand-50",
              )}
            >
              All products
            </Link>
          </li>
          {categories.map((c) => {
            const meta = categoryMeta(c.slug);
            const Icon = meta.icon;
            const active = activeCategory === c.slug;
            return (
              <li key={c.slug}>
                <Link
                  href={carry(`/category/${c.slug}`)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[14px] font-medium transition",
                    active ? "bg-brand-500 text-white" : "text-ink/85 hover:bg-brand-50",
                  )}
                >
                  <Icon className="size-4 shrink-0" style={{ color: active ? undefined : meta.ink }} />
                  <span className="flex-1">{c.name}</span>
                  <span className={cn("text-xs", active ? "text-brand-100" : "text-muted")}>{c.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <p className="mb-3 text-xs font-bold text-muted">Refine</p>
        <div className="space-y-2">
          {[
            { key: "stock", label: "In stock only" },
            ...(base.deals ? [] : [{ key: "deals", label: "On offer" }]),
          ].map((f) => {
            const on = searchParams[f.key] === "1";
            return (
              <Link
                key={f.key}
                href={hrefWith(path, searchParams, { [f.key]: on ? null : "1" })}
                scroll={false}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium hover:bg-brand-50"
              >
                <span className={cn("grid size-5 place-items-center rounded-md border-2 transition", on ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white")}>
                  {on && <Check className="size-3.5" strokeWidth={3} />}
                </span>
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-40">{sidebar}</div>
      </aside>

      <div>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <p className="mr-auto text-sm text-muted">
            <span className="font-bold text-ink">{total}</span> {total === 1 ? "product" : "products"}
          </p>
          <FilterSheet activeCount={activeFilters.length}>{sidebar}</FilterSheet>
          <SortSelect value={query.sort ?? "popular"} hrefs={sortHrefs} />
        </div>

        {activeFilters.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-2">
            {activeFilters.map((f) => (
              <Link key={f.label} href={f.href} scroll={false} className="chip chip-active gap-2 pr-2.5">
                {f.label} <X className="size-3.5" />
              </Link>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-600">
              <PackageSearch className="size-9" strokeWidth={1.5} />
            </span>
            <p className="mt-5 text-lg font-bold">Nothing matches just yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Try a different spelling or a brand name, or message us on WhatsApp. We can often order items in.
            </p>
            <Link href="/shop" className="btn-primary mt-6">
              Browse all products
            </Link>
          </div>
        ) : (
          <Reveal stagger className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} />
            ))}
          </Reveal>
        )}

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
            <PageLink href={hrefWith(path, searchParams, { page: String(page - 1) })} disabled={page <= 1} label="Previous page">
              <ChevronLeft className="size-4" />
            </PageLink>
            {pageWindow(page, totalPages).map((p, i) =>
              p === null ? (
                <span key={`gap-${i}`} className="px-1 text-muted">…</span>
              ) : (
                <PageLink key={p} href={hrefWith(path, searchParams, { page: p === 1 ? null : String(p) })} active={p === page} label={`Page ${p}`}>
                  {p}
                </PageLink>
              ),
            )}
            <PageLink href={hrefWith(path, searchParams, { page: String(page + 1) })} disabled={page >= totalPages} label="Next page">
              <ChevronRight className="size-4" />
            </PageLink>
          </nav>
        )}
      </div>
    </div>
  );
}

function pageWindow(page: number, total: number): (number | null)[] {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}

function PageLink({ href, children, active, disabled, label }: { href: string; children: React.ReactNode; active?: boolean; disabled?: boolean; label: string }) {
  const cls = cn(
    "grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-bold transition",
    active ? "bg-brand-500 text-white" : "bg-white text-ink shadow-card hover:bg-brand-50",
    disabled && "pointer-events-none opacity-40",
  );
  if (disabled) return <span className={cls} aria-hidden>{children}</span>;
  return (
    <Link href={href} className={cls} aria-label={label} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}

export function ListingSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <div className="hidden space-y-2 lg:block">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-9 animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
      <div>
        <div className="mb-5 h-11 w-full animate-pulse rounded-full bg-surface" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4.6] animate-pulse rounded-2xl bg-white shadow-card" />
          ))}
        </div>
      </div>
    </div>
  );
}
