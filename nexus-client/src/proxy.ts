import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that do not require authentication
const PUBLIC_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get token from cookie (matches backend HttpOnly cookie name)
  const token = request.cookies.get("jwt")?.value;

  const isPublicPath = PUBLIC_PATHS.includes(pathname) || pathname.startsWith("/invite/");
  const isLandingPage = pathname === "/";

  // 1. If not logged in and trying to access a protected route
  if (!token && !isPublicPath && !isLandingPage) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // 2. If logged in and trying to access landing/public auth routes, redirect to onboarding/workspace
  if (token && (isPublicPath || isLandingPage)) {
    const onboardingUrl = new URL("/onboarding", request.url);
    return NextResponse.redirect(onboardingUrl);
  }

  return NextResponse.next();
}

// Config to match routes
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - logo.png / logo.svg (brand assets)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|favicon.png|favicon-16x16.png|favicon-32x32.png|apple-icon.png|logo.png|logo.svg).*)",
  ],
};
export default proxy;
