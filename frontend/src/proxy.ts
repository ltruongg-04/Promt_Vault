import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication
const protectedRoutes = ["/account", "/admin"];

// Routes only for guests (redirect to / if logged in)
const guestOnlyRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];

// Routes only for admin
const adminRoutes = ["/admin"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for auth session cookie (set by frontend on login/register)
  // Note: This is a UX-only cookie (not the actual JWT).
  // Real authentication is validated by the backend via the Authorization header.
  const isLoggedIn = request.cookies.get("isLoggedIn")?.value === "true";

  // For protected routes: redirect to login if not authenticated
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // For guest-only routes: redirect to home if authenticated
  const isGuestOnly = guestOnlyRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isGuestOnly && isLoggedIn) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match protected and guest-only routes
    "/account/:path*",
    "/admin/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
