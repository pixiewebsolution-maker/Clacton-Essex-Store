import { christmasShowing, getChristmasProducts } from "@/lib/christmas";
import { christmasThemeOn } from "@/lib/season";
import { getToday } from "@/lib/today";
import { ProductRailSection } from "./Sections";

/**
 * Plum cakes and other Christmas treats. Put this inside <Suspense>: it checks today's date, so it only
 * appears between the dates in src/data/christmas.json.
 */
export async function ChristmasTreatsSection() {
  if (!(await christmasThemeOn()) || !christmasShowing(await getToday())) return null;
  const products = await getChristmasProducts();
  return <ProductRailSection title="Christmas treats" href="/christmas" linkLabel="See all Christmas treats" products={products} />;
}
