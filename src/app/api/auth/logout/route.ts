import { apiHandler, json } from "@/lib/api";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const POST = apiHandler(async () => {
  const res = json({ message: "Uspesno ste se odjavili" });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
  return res;
});
