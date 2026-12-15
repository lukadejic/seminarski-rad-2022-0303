import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { productCategories, productOffers } from "@/db/schema";
import { apiHandler, json, readBody } from "@/lib/api";
import { parseOfferInput } from "@/lib/offerInput";
import { requireUser } from "@/lib/session";

export const GET = apiHandler(async () => {
  const supplier = await requireUser("SUPPLIER");

  const rows = await db
    .select({ offer: productOffers, categoryName: productCategories.name })
    .from(productOffers)
    .innerJoin(productCategories, eq(productCategories.id, productOffers.categoryId))
    .where(eq(productOffers.supplierId, supplier.id))
    .orderBy(desc(productOffers.createdAt));

  return json(rows.map((r) => ({ ...r.offer, categoryName: r.categoryName })));
});

export const POST = apiHandler(async (req) => {
  const supplier = await requireUser("SUPPLIER");
  const input = parseOfferInput(await readBody(req));

  const [created] = await db
    .insert(productOffers)
    .values({ ...input, supplierId: supplier.id })
    .returning();

  return json(created, 201);
});
