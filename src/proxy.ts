import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LEGAL_SLUGS } from "@/lib/legal";

/**
 * Every public page (locale is a cookie, so pages render dynamically). Unknown
 * top-level paths are 404'd here — a dynamic route's `dynamicParams: false`
 * no longer yields a 404 status once the page reads a cookie.
 */
const PUBLIC_PATHS = new Set<string>([
  "/",
  "/hakkimizda",
  "/rezervasyon",
  ...LEGAL_SLUGS.map((s) => `/${s}`),
]);

/**
 * Next.js 16 proxy (the renamed `middleware`). Two jobs:
 *   1. Cheap auth gate for /admin — redirect anonymous requests to the login
 *      page. This is UX only; real authorization is enforced server-side in
 *      every admin page and server action (see src/lib/authz.ts).
 *   2. Baseline security headers on every response. CSP/HSTS are also set at the
 *      reverse proxy in production; these are the app-level defaults.
 */

const SESSION_COOKIES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
];

function hasSessionCookie(req: NextRequest): boolean {
  return SESSION_COOKIES.some((name) => req.cookies.has(name));
}

const IS_PROD = process.env.NODE_ENV === "production";

/**
 * Per-request CSP. `script-src` is a CSP3 strict policy: only the nonce'd
 * bootstrap (and, via `strict-dynamic`, the scripts it loads) may run — no
 * inline event handlers, no injected `<script>`. `'unsafe-inline' https:` are
 * ignored by browsers that understand the nonce; they're a fallback for very
 * old ones. `frame-src` is limited to the Google Maps embed.
 */
function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline' https:${
      IS_PROD ? "" : " 'unsafe-eval'"
    }`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-src https://www.google.com https://maps.google.com",
    "upgrade-insecure-requests",
  ].join("; ");
}

function withSecurityHeaders(res: NextResponse, csp?: string): NextResponse {
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  );
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (IS_PROD) {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }
  if (csp) res.headers.set("Content-Security-Policy", csp);
  return res;
}

export function proxy(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;

  const nonce = crypto.randomUUID().replace(/-/g, "");
  const csp = contentSecurityPolicy(nonce);
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);
  const pass = () =>
    NextResponse.next({ request: { headers: requestHeaders } });

  const isAdmin = pathname.startsWith("/admin");
  const isLogin = pathname === "/admin/login";

  if (isAdmin && !isLogin && !hasSessionCookie(req)) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("callbackUrl", pathname);
    return withSecurityHeaders(NextResponse.redirect(url), csp);
  }

  // Signed-in users hitting the login page go to the dashboard.
  if (isLogin && hasSessionCookie(req)) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return withSecurityHeaders(NextResponse.redirect(url), csp);
  }

  // Unknown public path -> render the 404 with a real 404 status.
  if (
    !isAdmin &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/_next/") &&
    !PUBLIC_PATHS.has(pathname)
  ) {
    return withSecurityHeaders(
      NextResponse.rewrite(new URL("/_not-found", req.url), {
        status: 404,
        request: { headers: requestHeaders },
      }),
      csp,
    );
  }

  return withSecurityHeaders(pass(), csp);
}

export const config = {
  matcher: [
    // Everything except Next internals and static asset file extensions.
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|uploads/).*)",
  ],
};
