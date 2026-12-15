import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { productCategories, productOffers } from "@/db/schema";
import { apiHandler, json, readBody } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { text } from "@/lib/validation";

export const GET = apiHandler(async () => {
  await requireUser();

  const rows = await db
    .select({
      id: productCategories.id,
      name: productCategories.name,
      offerCount: count(productOffers.id),
    })
    .from(productCategories)
    .leftJoin(productOffers, eq(productOffers.categoryId, productCategories.id))
    .groupBy(productCategories.id)
    .orderBy(asc(productCategories.name));

  return json(rows);
});

export const POST = apiHandler(async (req) => {
  await requireUser("ADMIN", "SUPPLIER");
  const body = await readBody<{ name?: string }>(req);

  const [created] = await db
    .insert(productCategories)
    .values({ name: text(body.name, "naziv", { required: true, max: 100 })! })
    .returning();

  return json(created, 201);
});
