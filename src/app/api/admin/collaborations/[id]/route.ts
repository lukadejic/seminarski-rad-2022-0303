import { eq } from "drizzle-orm";
import { db } from "@/db";
import { collaborations } from "@/db/schema";
import { apiHandler, HttpError, json, type RouteCtx } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { requireUuid } from "@/lib/validation";

export const DELETE = apiHandler(async (_req, { params }: RouteCtx) => {
  await requireUser("ADMIN");
  const id = requireUuid((await params).id);

  const deleted = await db.delete(collaborations).where(eq(collaborations.id, id)).returning();
  if (deleted.length === 0) throw new HttpError(404, "Saradnja nije pronadjena");

  return json({ message: "Saradnja je prekinuta" });
});
