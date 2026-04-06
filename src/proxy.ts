import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { jwtVerify } from "jose";

const intlMiddleware = createMiddleware(routing);

const ADMIN_PATHS = ["/leads", "/onboarding_details"];

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  return new TextEncoder().encode(secret);
}

/**
 * Optional IP allowlist for admin pages.
 * Set ADMIN_ALLOWED_IPS in .env.local as a comma-separated list.
 * Example: ADMIN_ALLOWED_IPS=123.45.67.89,98.76.54.32
 * If not set, admin pages are accessible from any IP (still requires JWT).
 */
function getAdminAllowedIPs(): string[] | null {
  const raw = process.env.ADMIN_ALLOWED_IPS;
  if (!raw) return null;
  return raw.split(",").map((ip) => ip.trim()).filter(Boolean);
}

function getClientIP(request: NextRequest): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function isAdminPath(pathname: string): boolean {
  const pathWithoutLocale = pathname.replace(/^\/(pt-BR|en)/, "");
  if (pathWithoutLocale === "/leads/login" || pathWithoutLocale === "/onboarding_details/login") return false;
  return ADMIN_PATHS.some((p) => pathWithoutLocale.startsWith(p));
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isAdminPath(pathname)) {
    // IP allowlist check (if configured)
    const allowedIPs = getAdminAllowedIPs();
    if (allowedIPs) {
      const clientIP = getClientIP(request);
      if (!allowedIPs.includes(clientIP)) {
        return new NextResponse("Forbidden", { status: 403 });
      }
    }

    const token = request.cookies.get("admin_token")?.value;

    if (!token) {
      const locale = pathname.startsWith("/en") ? "en" : "pt-BR";
      const loginUrl = new URL(`/${locale}/leads/login`, request.url);
      return NextResponse.redirect(loginUrl);
    }

    try {
      await jwtVerify(token, getJwtSecret());
    } catch {
      const locale = pathname.startsWith("/en") ? "en" : "pt-BR";
      const loginUrl = new URL(`/${locale}/leads/login`, request.url);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("admin_token");
      return response;
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};
