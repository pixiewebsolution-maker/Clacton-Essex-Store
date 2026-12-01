import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, PackageSearch, X } from "lucide-react";
import { getBrands, getCategories, getProducts } from "@/lib/catalog";
import { brandName } from "@/lib/brand-names";
import { categoryMeta } from "@/lib/category-meta";
import { hrefWith, parseQuery, selectedBrands, SOONEST_OPTION, SORT_OPTIONS, type SearchParams } from "@/lib/query";
import { getToday } from "@/lib/today";
import type { ProductQuery } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/product/ProductCard";
import { SortSelect } from "./SortSelect";
import { FilterSheet } from "./FilterSheet";

interface Props {
  path: string;
  searchParams: SearchParams;
  base?: ProductQuery;
  activeCategory?: string;
}

export async function ProductListing({ path, searchParams, base = {}, activeCategory }: Props) {
  const today = await getToday();
  const query = parseQuery(searchParams, base, today);
  const soon = Boolean(query.soonFrom);
  const picked = base.brands ? [] : selectedBrands(searchParams);
  const [result, categories, allBrands, soonResult] = await Promise.all([
    getProducts(query),
    getCategories(),
    base.brands ? [] : getBrands({ ...base, search: query.search, inStock: query.inStock, deals: query.deals, badge: query.badge, department: query.department, soonFrom: query.soonFrom }),
    // Only offer "Enjoy soon" when it would find something
    soon ? null : getProducts({ ...query, soonFrom: today, sort: "soonest", page: 1, perPage: 1 }),
  ]);
  const showSoon = soon || Boolean(soonResult?.total);
  const brands = allBrands
    .filter((b) => b.count > 0 || picked.includes(b.slug))
    .sort((a, b) => a.name.localeCompare(b.name));
  const brandHref = (slug: string) => {
    const next = picked.includes(slug) ? picked.filter((b) => b !== slug) : [...picked, slug];
    return hrefWith(path, searchParams, { brand: next.length ? next.join(",") : null });
  };
  const { items, total, page, totalPages } = result;

  const sortOptions = soon ? [SOONEST_OPTION, ...SORT_OPTIONS] : SORT_OPTIONS;
  const defaultSort = soon ? "soonest" : "popular";
  const sortHrefs = Object.fromEntries(sortOptions.map((o) => [o.value, hrefWith(path, searchParams, { sort: o.value === defaultSort ? null : o.value })]));
  // Turning the filter on starts with the soonest dates. Turning it off goes back to the usual order.
  const soonHref = hrefWith(path, searchParams, { soon: soon ? null : "1", sort: null });
  const activeFilters = [
    ...picked.map((slug) => ({ label: brandName(slug), href: brandHref(slug) })),
    query.search && !base.search && { label: `"${query.search}"`, href: hrefWith(path, searchParams, { q: null }) },
    query.department && !base.department && { label: query.department === "women" ? "Women's" : "Men's", href: hrefWith(path, searchParams, { for: null }) },
    soon && { label: "Enjoy soon", href: soonHref },
    searchParams.stock === "1" && { label: "In stock", href: hrefWith(path, searchParams, { stock: null }) },
    searchParams.deals === "1" && !base.deals && { label: "On offer", href: hrefWith(path, searchParams, { deals: null }) },
  ].filter(Boolean) as { label: string; href: string }[];

  const carry = (href: string) => {
    // keep the search term when switching category
    return query.search && !base.search ? `${href}?q=${encodeURIComponent(query.search)}` : href;
  };

  const showCategories = path === "/shop" || Boolean(activeCategory);
  const sidebar = (
    <div className="space-y-7">
      {activeCategory === "footwear" && (
        <div>
          <p className="mb-3 text-sm font-bold">Shop for</p>
          {(["women", "men"] as const).map((d) => (
            <FilterOption key={d} href={hrefWith(path, searchParams, { for: query.department === d ? null : d })} on={query.department === d}>
              {d === "women" ? "Women" : "Men"}
            </FilterOption>
          ))}
        </div>
      )}
      {brands.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-bold">Brands</p>
          <div className="thin-scrollbar max-h-[296px] space-y-0.5 overflow-y-auto pr-1">
            {brands.map((b) => (
              <FilterOption key={b.slug} href={brandHref(b.slug)} on={picked.includes(b.slug)}>
                {b.name}
              </FilterOption>
            ))}
          </div>
        </div>
      )}
      <div>
        <p className="mb-3 text-sm font-bold">Availability and offers</p>
        <div className="space-y-2">
          {showSoon && (
            <FilterOption href={soonHref} on={soon}>
              Enjoy soon
            </FilterOption>
          )}
          {[
            { key: "stock", label: "In stock only" },
            ...(base.deals ? [] : [{ key: "deals", label: "On offer" }]),
          ].map((f) => {
            const on = searchParams[f.key] === "1";
            return (
              <FilterOption key={f.key} href={hrefWith(path, searchParams, { [f.key]: on ? null : "1" })} on={on}>
                {f.label}
              </FilterOption>
            );
          })}
        </div>
      </div>
      {showCategories && (
        <div>
          <p className="mb-3 text-sm font-bold">Categories</p>
          <ul className="space-y-0.5">
            <li>
              <Link
                href={carry("/shop")}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2 text-[16px] font-medium transition",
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
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[16px] font-medium transition",
                      active ? "bg-brand-500 text-white" : "text-ink/85 hover:bg-brand-50",
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="flex-1">{c.name}</span>
                    <span className={cn("text-xs", active ? "text-brand-100" : "text-muted")}>{c.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        {sidebar}
      </aside>

      <div>
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <p className="mr-auto text-sm text-muted">
            <span className="font-bold text-ink">{total}</span> {total === 1 ? "product" : "products"}
          </p>
          <FilterSheet activeCount={activeFilters.length}>{sidebar}</FilterSheet>
          <SortSelect value={query.sort ?? "popular"} options={sortOptions} hrefs={sortHrefs} />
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

        {soon && items.length > 0 && (
          <p className="mb-5 rounded-xl bg-brand-50 px-5 py-4 text-base">
            Great picks for your next few meals. Each one shows its date{query.sort === "soonest" && ", with the soonest first"}.
          </p>
        )}

        {items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-600">
              <PackageSearch className="size-9" strokeWidth={1.5} />
            </span>
            <p className="mt-5 text-lg font-bold">No products match</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Remove a filter or try a different word. You can also message us on WhatsApp to ask about a product.
            </p>
            <Link href="/shop" className="btn-primary mt-6">
              Browse all products
            </Link>
          </div>
        ) : (
          // The key changes with the filters, so new results fade in
          <Reveal key={hrefWith(path, searchParams, { page: String(page) })} stagger className="grid animate-fade grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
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

/** Filter row that works as a link, so filters stay in the URL and can be shared. */
function FilterOption({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      data-keep-open
      aria-current={on ? "true" : undefined}
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-[16px] font-medium hover:bg-brand-50"
    >
      <span className={cn("grid size-5 shrink-0 place-items-center rounded border-2 transition", on ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white")}>
        {on && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      {children}
    </Link>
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
