import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { productOffers } from "@/db/schema";
import { apiHandler, HttpError, json, readBody, type RouteCtx } from "@/lib/api";
import { parseOfferInput } from "@/lib/offerInput";
import { requireUser } from "@/lib/session";
import { requireUuid } from "@/lib/validation";

function ownOffer(supplierId: string, id: string) {
  return and(eq(productOffers.id, id), eq(productOffers.supplierId, supplierId));
}

export const GET = apiHandler(async (_req, { params }: RouteCtx) => {
  const supplier = await requireUser("SUPPLIER");
  const id = requireUuid((await params).id);

  const [offer] = await db.select().from(productOffers).where(ownOffer(supplier.id, id));
  if (!offer) throw new HttpError(404, "Ponuda nije pronadjena");
  return json(offer);
});

export const PUT = apiHandler(async (req, { params }: RouteCtx) => {
  const supplier = await requireUser("SUPPLIER");
  const id = requireUuid((await params).id);
  const input = parseOfferInput(await readBody(req));

  const [updated] = await db
    .update(productOffers)
    .set(input)
    .where(ownOffer(supplier.id, id))
    .returning();

  if (!updated) throw new HttpError(404, "Ponuda nije pronadjena");
  return json(updated);
});

export const DELETE = apiHandler(async (_req, { params }: RouteCtx) => {
  const supplier = await requireUser("SUPPLIER");
  const id = requireUuid((await params).id);

  const deleted = await db
    .delete(productOffers)
    .where(ownOffer(supplier.id, id))
    .returning({ id: productOffers.id });

  if (deleted.length === 0) throw new HttpError(404, "Ponuda nije pronadjena");
  return json({ message: "Ponuda je obrisana" });
});
