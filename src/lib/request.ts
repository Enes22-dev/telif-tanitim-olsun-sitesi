import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { env } from "@/lib/env";

/**
 * Best-effort client IP from proxy headers. `X-Real-IP` is set by nginx from
 * the real TCP peer (`$remote_addr`) and is the trusted source; the *last*
 * `X-Forwarded-For` entry is nginx's `$proxy_add_x_forwarded_for` append (also
 * the real peer) and the fallback. The client-supplied left-hand XFF entries
 * are never used — they are spoofable. Only for rate-limiting and audit
 * fingerprints, never for authorization.
 */
export function clientIpFromHeaders(get: (name: string) => string | null): string {
  const realIp = get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const xff = get("x-forwarded-for");
  if (xff) {
    const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1]!;
  }
  return "unknown";
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  return clientIpFromHeaders((n) => h.get(n));
}

/** One-way fingerprint of an IP, salted with a server secret. */
export function hashIp(ip: string): string {
  const salt = env.PREVIEW_TOKEN_SECRET ?? env.AUTH_SECRET;
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export async function getUserAgent(): Promise<string | null> {
  const h = await headers();
  return h.get("user-agent");
}
