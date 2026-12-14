import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readToken } from "@/lib/auth";
import type { UserRole } from "@/db/schema/enums";

// koje uloge smeju na koji deo aplikacije
const roleAccess: { prefix: string; roles: UserRole[] }[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/importer", roles: ["IMPORTER"] },
  { prefix: "/supplier", roles: ["SUPPLIER"] },
  { prefix: "/dashboard", roles: ["ADMIN", "IMPORTER", "SUPPLIER"] },
];

const guestOnly = ["/login", "/register"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const user = await readToken(req.cookies.get(SESSION_COOKIE)?.value);

  if (guestOnly.includes(pathname)) {
    return user ? NextResponse.redirect(new URL("/dashboard", req.url)) : NextResponse.next();
  }

  const rule = roleAccess.find((r) => pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();

  if (!user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!rule.roles.includes(user.role)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/importer/:path*",
    "/supplier/:path*",
    "/login",
    "/register",
  ],
};
