import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { apiHandler, json } from "@/lib/api";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { getSessionUser } from "@/lib/session";
import { publicUserColumns } from "@/lib/userDto";

export const GET = apiHandler(async () => {
  const session = await getSessionUser();
  // gost nije greska, samo nema korisnika
  if (!session) return json({ user: null });

  const [user] = await db.select(publicUserColumns).from(users).where(eq(users.id, session.id));

  if (!user) {
    const res = json({ user: null });
    res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
    return res;
  }

  return json({ user });
});
