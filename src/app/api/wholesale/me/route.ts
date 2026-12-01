import { getWholesaleSession, privateJson } from "@/lib/wholesale-server";

/** Bulk prices for the logged-in customer. Anyone else gets nothing. */
export async function GET() {
  const session = await getWholesaleSession();
  if (!session) return privateJson({ account: null });
  const { customer, pricing } = session;
  return privateJson({ account: { name: customer.name, company: customer.company }, pricing });
}
