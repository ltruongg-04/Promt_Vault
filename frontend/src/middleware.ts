import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication
const protectedRoutes = ["/account", "/admin"];

// Routes only for guests (redirect to / if logged in)
const guestOnlyRoutes = ["/login", "/register", "/forgot-password", "/reset-password"];

// Routes only for admin
const adminRoutes = ["/admin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for access token in cookies or Authorization header
  // Note: We use a simple cookie check here since the actual JWT validation
  // happens on the backend. This is just a UX optimization.
  const accessToken = request.cookies.get("accessToken")?.value;

  // For protected routes: redirect to login if not authenticated
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute && !accessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // For guest-only routes: redirect to home if authenticated
  const isGuestOnly = guestOnlyRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isGuestOnly && accessToken) {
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
