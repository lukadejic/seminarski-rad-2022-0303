import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { apiHandler, HttpError, json, readBody } from "@/lib/api";
import { createToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const POST = apiHandler(async (req) => {
  const { email, password } = await readBody<{ email?: string; password?: string }>(req);

  if (!email || !password) throw new HttpError(400, "Unesite email i lozinku");

  const [user] = await db.select().from(users).where(eq(users.email, email.trim().toLowerCase()));

  const valid = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !valid) throw new HttpError(401, "Pogresan email ili lozinka");

  const token = await createToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  const { password: _ignored, ...publicUser } = user;
  void _ignored;

  const res = json({ user: publicUser });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
});
