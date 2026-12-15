import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { users, userRole, type UserRole } from "@/db/schema";
import { apiHandler, json } from "@/lib/api";
import { requireUser } from "@/lib/session";
import { publicUserColumns } from "@/lib/userDto";

export const GET = apiHandler(async (req) => {
  await requireUser("ADMIN");

  const role = new URL(req.url).searchParams.get("role");
  const validRole = userRole.enumValues.includes(role as UserRole) ? (role as UserRole) : null;

  const rows = await db
    .select(publicUserColumns)
    .from(users)
    .where(validRole ? eq(users.role, validRole) : undefined)
    .orderBy(asc(users.role), asc(users.companyName));

  return json(rows);
});
