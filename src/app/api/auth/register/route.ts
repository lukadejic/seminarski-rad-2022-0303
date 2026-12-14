import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { apiHandler, HttpError, json, readBody } from "@/lib/api";
import { createToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { isEmail, text } from "@/lib/validation";
import { publicUserColumns } from "@/lib/userDto";

type RegisterBody = {
  email?: string;
  password?: string;
  companyName?: string;
  country?: string;
  address?: string;
  role?: string;
};

export const POST = apiHandler(async (req) => {
  const body = await readBody<RegisterBody>(req);

  const email = text(body.email, "email", { required: true, max: 160 })!.toLowerCase();
  const companyName = text(body.companyName, "naziv firme", { required: true, max: 160 });
  const country = text(body.country, "drzava", { required: true, max: 80 });
  const address = text(body.address, "adresa", { required: true });
  const password = body.password ?? "";

  if (!isEmail(email)) throw new HttpError(400, "Email adresa nije ispravna");
  if (password.length < 6) throw new HttpError(400, "Lozinka mora imati najmanje 6 karaktera");

  // admin se ne moze registrovati preko javne forme
  if (body.role !== "IMPORTER" && body.role !== "SUPPLIER") {
    throw new HttpError(400, "Uloga mora biti IMPORTER ili SUPPLIER");
  }

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing.length > 0) throw new HttpError(409, "Korisnik sa ovim emailom vec postoji");

  const [created] = await db
    .insert(users)
    .values({
      email,
      companyName,
      country,
      address,
      role: body.role,
      password: await bcrypt.hash(password, 10),
    })
    .returning(publicUserColumns);

  const token = await createToken({
    id: created.id,
    email: created.email,
    role: created.role,
  });

  const res = json({ user: created }, 201);
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
  return res;
});
