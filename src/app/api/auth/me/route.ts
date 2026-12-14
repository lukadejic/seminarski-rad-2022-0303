import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { apiHandler, json } from "@/lib/api";
import { getSessionUser } from "@/lib/session";
import { publicUserColumns } from "@/lib/userDto";

export const GET = apiHandler(async () => {
  const session = await getSessionUser();
  // gost nije greska, samo nema korisnika
  if (!session) return json({ user: null });

  const [user] = await db.select(publicUserColumns).from(users).where(eq(users.id, session.id));
  return json({ user: user ?? null });
});
