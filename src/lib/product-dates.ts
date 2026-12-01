import { enjoySoon } from "./site";
import type { ProductDates } from "./types";

// Written out here so the server and every browser show exactly the same text
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 86_400_000;

/**
 * Turns "2027-08-14" into "14 August 2027", or "2027-08" into "August 2027" when the pack only shows a
 * month. `short` uses three-letter months. Returns null if it isn't a real date in one of these formats.
 */
export function formatDate(value: string, short = false): string | null {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), match[3] ? Number(match[3]) : null];
  const name = MONTHS[month - 1];
  if (!name || (day !== null && (day < 1 || day > new Date(Date.UTC(year, month, 0)).getUTCDate()))) return null;
  return [day, short ? name.slice(0, 3) : name, year].filter((part) => part !== null).join(" ");
}

/**
 * The date to show customers. UK food has one or the other: "use by" is about safety and "best before" is
 * about quality. If both are filled in by mistake, the safety date is shown.
 */
export function expiryDate(dates?: ProductDates) {
  if (dates?.useBy) return { type: "use-by", label: "Use by", value: dates.useBy } as const;
  if (dates?.bestBefore) return { type: "best-before", label: "Best before", value: dates.bestBefore } as const;
  return null;
}

/* Days are written like "2027-08-14", so they can be compared as text. ---------------------------------- */

export const addDays = (day: string, count: number) => new Date(Date.parse(day) + count * DAY).toISOString().slice(0, 10);

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/**
 * The last day covered by the product's date, or null if it can't be worked out. A month-only best before
 * date lasts until the end of that month. A use by date must include the day, because it's about safety.
 */
function lastDay(dates?: ProductDates): string | null {
  const expiry = expiryDate(dates);
  if (!expiry || !formatDate(expiry.value)) return null;
  if (expiry.value.length === 10) return expiry.value;
  if (expiry.type === "use-by") return null;
  const [year, month] = expiry.value.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

/** Days left for a product that belongs in "Enjoy soon", or null. Anything out of date or too close to its date is left out. */
export function enjoySoonDays(dates: ProductDates | undefined, today: string): number | null {
  const last = lastDay(dates);
  if (!last) return null;
  const left = daysBetween(today, last);
  const { from, to } = dates?.useBy ? enjoySoon.useBy : enjoySoon.bestBefore;
  return left >= from && left <= to ? left : null;
}

/**
 * Why a product can't be ordered for a chosen day because of its use by date, or null if it can.
 * `earliest` is the first day the shop can deliver it or have it ready to collect.
 */
export function checkUseBy(name: string, dates: ProductDates | undefined, chosen: string, earliest: string): string | null {
  if (!dates?.useBy) return null;
  const last = lastDay(dates);
  if (!last) return `We need to check the use by date for ${name}. Please remove it from your basket or contact us.`;
  if (earliest > last) return `${name} can't be ready before its use by date. Please remove it from your basket.`;
  if (chosen < earliest) return `Please choose another day for your order. ${name} needs a day from ${formatDate(earliest)} to ${formatDate(last)}.`;
  if (chosen > last) return `${name} has a use by date of ${formatDate(last)}. Please choose that day or earlier, or remove it from your basket.`;
  return null;
}
