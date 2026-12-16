import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { containerOffers } from "@/db/schema";
import { apiHandler, HttpError, json, type RouteCtx } from "@/lib/api";
import { getEditableContainer } from "@/lib/importerAccess";
import { requireUser } from "@/lib/session";
import { requireUuid } from "@/lib/validation";

type Ctx = RouteCtx<{ id: string; itemId: string }>;

export const DELETE = apiHandler(async (_req, { params }: Ctx) => {
  const importer = await requireUser("IMPORTER");
  const { id, itemId } = await params;
  const container = await getEditableContainer(importer.id, requireUuid(id));

  const deleted = await db
    .delete(containerOffers)
    .where(
      and(
        eq(containerOffers.id, requireUuid(itemId)),
        eq(containerOffers.containerId, container.id),
      ),
    )
    .returning();

  if (deleted.length === 0) throw new HttpError(404, "Stavka nije pronadjena");
  return json({ message: "Stavka je uklonjena" });
});
