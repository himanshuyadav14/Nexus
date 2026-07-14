import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge proxy / middleware.
 *
 * Auth uses an HttpOnly `jwt` cookie set by the API host
 * (e.g. Render). That cookie is cross-origin and is NOT sent
 * to this Next.js origin (e.g. Vercel), so we cannot gate
 * routes here. Client-side AuthProvider handles session checks
 * and redirects instead.
 */
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|favicon.png|favicon-16x16.png|favicon-32x32.png|apple-icon.png|logo.png|logo.svg).*)",
  ],
};

export default proxy;
