import type { NextRequest } from "next/server";
import { getProducts } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (q.length < 2) return Response.json({ items: [], total: 0 });
  const { items, total } = await getProducts({ search: q, perPage: 6 });
  return Response.json({ items, total }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
