import "server-only";
import { connection } from "next/server";

/** Today's date in the UK, such as "2027-08-14", wherever the server is. */
export function ukDate() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Use this on pages. It waits for a real visit, so the date never comes from when the site was built. */
export async function getToday() {
  await connection();
  return ukDate();
}
