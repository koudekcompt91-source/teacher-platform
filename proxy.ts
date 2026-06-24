import { NextResponse, type NextRequest } from "next/server";
import { decryptSession } from "@/lib/jwt";
import { dashboardPathForRole } from "@/lib/roles";
import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";

// In Next.js 16 "Middleware" was renamed to "Proxy" (proxy.ts at project root),
// and it now runs on the Node.js runtime by default.
//
// These are OPTIMISTIC checks only (cookie/JWT, no DB). The real authorization
// happens in the Data Access Layer and Server Actions, close to the data.

const ROLE_PREFIXES = {
  ADMIN: "/admin",
  TEACHER: "/teacher",
  STUDENT: "/student",
} as const;

const AUTH_PAGES = ["/login", "/register"];

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await decryptSession(token);

  const isProtected = Object.values(ROLE_PREFIXES).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthPage = AUTH_PAGES.includes(pathname);

  // Not authenticated.
  if (!session) {
    if (isProtected) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Authenticated users shouldn't see the login/register pages.
  if (isAuthPage) {
    return NextResponse.redirect(
      new URL(dashboardPathForRole(session.role), req.url),
    );
  }

  // Role-based section guards: keep users inside their own area.
  for (const [role, prefix] of Object.entries(ROLE_PREFIXES)) {
    const inSection = pathname === prefix || pathname.startsWith(`${prefix}/`);
    if (inSection && session.role !== role) {
      return NextResponse.redirect(
        new URL(dashboardPathForRole(session.role), req.url),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  // Run on everything except API routes, Next internals, and static assets.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
