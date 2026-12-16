import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { containerOffers, containers, productOffers } from "@/db/schema";
import { apiHandler, json, readBody } from "@/lib/api";
import { summarize } from "@/lib/containerCalc";
import { parseContainerInput } from "@/lib/containerInput";
import { requireUser } from "@/lib/session";

export const GET = apiHandler(async (req) => {
  const importer = await requireUser("IMPORTER");
  const status = new URL(req.url).searchParams.get("status");

  const list = await db
    .select()
    .from(containers)
    .where(eq(containers.importerId, importer.id))
    .orderBy(desc(containers.createdAt));

  const items = await db
    .select({
      containerId: containerOffers.containerId,
      quantity: containerOffers.quantity,
      unitPriceAtTime: containerOffers.unitPriceAtTime,
      width: productOffers.width,
      height: productOffers.height,
      depth: productOffers.depth,
    })
    .from(containerOffers)
    .innerJoin(productOffers, eq(productOffers.id, containerOffers.productOfferId))
    .innerJoin(containers, eq(containers.id, containerOffers.containerId))
    .where(eq(containers.importerId, importer.id));

  const result = list
    .filter((c) => !status || c.status === status)
    .map((c) => {
      const own = items.filter((i) => i.containerId === c.id);
      return { ...c, itemCount: own.length, summary: summarize(c, own) };
    });

  return json(result);
});

export const POST = apiHandler(async (req) => {
  const importer = await requireUser("IMPORTER");
  const input = parseContainerInput(await readBody(req));

  const [created] = await db
    .insert(containers)
    .values({ ...input, importerId: importer.id })
    .returning();

  return json(created, 201);
});
