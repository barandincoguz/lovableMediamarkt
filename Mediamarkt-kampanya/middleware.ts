import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  PANEL_COOKIE_NAME,
  PANEL_COOKIE_VALUE
} from "@/lib/panel-auth-shared";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/api/panel/auth/login") {
    return NextResponse.next();
  }

  const isAuthorized =
    request.cookies.get(PANEL_COOKIE_NAME)?.value === PANEL_COOKIE_VALUE;

  if (isAuthorized) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/panel")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = request.nextUrl.clone();
  url.pathname = "/panel-login";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/panel/:path*", "/api/panel/:path*"]
};
