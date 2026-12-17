import { NextResponse, type NextRequest } from "next/server";
import { matchesRequestOrigin } from "@/lib/server/request-origin";

/**
 * Central CSRF guard for the JSON API. Every state-changing request (POST/PUT/PATCH/DELETE) to /api must come
 * from our own origin; cross-site requests are rejected before any route runs. Defence in depth on top of the
 * SameSite=Lax session cookie and each route's own auth. Safe methods (GET/HEAD/OPTIONS) are untouched, and the
 * matcher keeps pages and static assets out of this path so ISR/CDN caching is unaffected.
 */
export function proxy(request: NextRequest) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) return NextResponse.next();
  if (matchesRequestOrigin(request)) return NextResponse.next();
  return NextResponse.json({ error: "Cross-site requests are not allowed." }, { status: 403, headers: { "Cache-Control": "no-store" } });
}

export const config = { matcher: "/api/:path*" };
