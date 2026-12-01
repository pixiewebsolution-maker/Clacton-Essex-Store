import { CalendarDays } from "lucide-react";
import { expiryDate, formatDate } from "@/lib/product-dates";
import type { ProductDates } from "@/lib/types";
import { cn } from "@/lib/utils";

const NOTES = {
  "use-by": "Use by dates are about safety. Don't eat this after the date shown.",
  "best-before": "Best before dates are about quality, not safety.",
};

/** A readable date. Anything that isn't a standard date is shown exactly as it was entered. */
function DateText({ value, short }: { value: string; short?: boolean }) {
  const text = formatDate(value, short);
  return text ? <time dateTime={value}>{text}</time> : value;
}

/** Product page panel with the manufactured date and the use by or best before date. Shows nothing if there are none. */
export function ProductDatesPanel({ dates }: { dates?: ProductDates }) {
  const expiry = expiryDate(dates);
  const items = [dates?.made ? { label: "Manufactured", value: dates.made } : null, expiry].filter((item) => item !== null);
  if (!items.length) return null;

  return (
    <section aria-labelledby="dates-heading" className="mt-5 rounded-xl bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 id="dates-heading" className="flex items-center gap-2 text-base">
          <CalendarDays className="size-5 text-brand-500" strokeWidth={1.75} /> Product dates
        </h2>
        {dates?.sample && <span className="rounded-md border border-dashed border-brand-300 px-2 py-0.5 text-xs font-semibold text-brand-600">Sample dates</span>}
      </div>
      <dl className={cn("mt-4 grid gap-4", items.length > 1 && "min-[430px]:grid-cols-2 min-[430px]:gap-0 min-[430px]:divide-x min-[430px]:divide-line")}>
        {items.map((item, i) => (
          <div key={item.label} className={cn(i > 0 && "min-[430px]:pl-5")}>
            <dt className="text-sm text-muted">{item.label}</dt>
            <dd className="mt-0.5 text-lg leading-snug font-semibold">
              <DateText value={item.value} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
        {expiry && <span className={cn(expiry.type === "use-by" && "font-semibold text-ink")}>{NOTES[expiry.type]} </span>}
        Dates can vary between packs, so always check the label.
      </p>
    </section>
  );
}

/** One short line for product cards. It only shows a proper use by or best before date. */
export function CardDate({ dates }: { dates?: ProductDates }) {
  const expiry = expiryDate(dates);
  if (!expiry || !formatDate(expiry.value)) return null;
  return (
    <p className={cn("mt-2 flex items-start gap-1.5 text-xs leading-snug", expiry.type === "use-by" ? "font-semibold text-ink" : "text-muted")}>
      <CalendarDays className="mt-px size-4 shrink-0 text-brand-500" strokeWidth={1.75} aria-hidden />
      <span>
        {expiry.label}{" "}
        <span className="whitespace-nowrap">
          <DateText value={expiry.value} short />
        </span>
      </span>
    </p>
  );
}
