import { and, asc, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { productOffers } from "@/db/schema";
import { apiHandler, json } from "@/lib/api";
import { partnerOffersQuery } from "@/lib/importerOffers";
import { requireUser } from "@/lib/session";
import { isUuid } from "@/lib/validation";

const sortOptions = {
  newest: desc(productOffers.createdAt),
  price_asc: asc(productOffers.price),
  price_desc: desc(productOffers.price),
  name: asc(productOffers.name),
};

export const GET = apiHandler(async (req) => {
  const importer = await requireUser("IMPORTER");
  const params = new URL(req.url).searchParams;

  const filters: SQL[] = [];
  const q = params.get("q")?.trim();
  const categoryId = params.get("categoryId");
  const supplierId = params.get("supplierId");

  if (q) {
    filters.push(or(ilike(productOffers.name, `%${q}%`), ilike(productOffers.code, `%${q}%`))!);
  }
  if (categoryId && isUuid(categoryId)) filters.push(eq(productOffers.categoryId, categoryId));
  if (supplierId && isUuid(supplierId)) filters.push(eq(productOffers.supplierId, supplierId));

  const sortKey = (params.get("sort") ?? "newest") as keyof typeof sortOptions;
  const orderBy = sortOptions[sortKey] ?? sortOptions.newest;

  const rows = await partnerOffersQuery(importer.id, and(...filters)).orderBy(orderBy);
  return json(rows);
});
