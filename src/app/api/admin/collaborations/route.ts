import { desc, eq, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { collaborations, users } from "@/db/schema";
import { apiHandler, HttpError, json, readBody } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { requireUuid } from "@/lib/validation";

export const GET = apiHandler(async () => {
  await requireUser("ADMIN");

  const importer = alias(users, "importer");
  const supplier = alias(users, "supplier");

  const rows = await db
    .select({
      id: collaborations.id,
      createdAt: collaborations.createdAt,
      importerId: importer.id,
      importerCompany: importer.companyName,
      importerEmail: importer.email,
      supplierId: supplier.id,
      supplierCompany: supplier.companyName,
      supplierEmail: supplier.email,
      supplierCountry: supplier.country,
    })
    .from(collaborations)
    .innerJoin(importer, eq(importer.id, collaborations.importerId))
    .innerJoin(supplier, eq(supplier.id, collaborations.supplierId))
    .orderBy(desc(collaborations.createdAt));

  return json(rows);
});

export const POST = apiHandler(async (req) => {
  await requireUser("ADMIN");
  const body = await readBody<{ importerId?: string; supplierId?: string }>(req);

  const importerId = requireUuid(body.importerId ?? "", "Uvoznik");
  const supplierId = requireUuid(body.supplierId ?? "", "Dobavljac");

  const found = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(inArray(users.id, [importerId, supplierId]));

  if (found.find((u) => u.id === importerId)?.role !== "IMPORTER") {
    throw new HttpError(400, "Izabrani korisnik nije uvoznik");
  }
  if (found.find((u) => u.id === supplierId)?.role !== "SUPPLIER") {
    throw new HttpError(400, "Izabrani korisnik nije dobavljac");
  }

  const [created] = await db
    .insert(collaborations)
    .values({ importerId, supplierId })
    .onConflictDoNothing()
    .returning();

  if (!created) throw new HttpError(409, "Saradnja izmedju ovih firmi vec postoji");
  return json(created, 201);
});
