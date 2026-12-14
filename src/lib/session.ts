import { cookies } from "next/headers";
import type { UserRole } from "@/db/schema/enums";
import { HttpError } from "./api";
import { SESSION_COOKIE, readToken, type SessionUser } from "./auth";

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return readToken(store.get(SESSION_COOKIE)?.value);
}

// baca 401 ako korisnik nije prijavljen, odnosno 403 ako nema odgovarajucu ulogu
export async function requireUser(...roles: UserRole[]): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new HttpError(401, "Morate biti prijavljeni");
  if (roles.length > 0 && !roles.includes(user.role)) {
    throw new HttpError(403, "Nemate pravo pristupa ovom resursu");
  }
  return user;
}
