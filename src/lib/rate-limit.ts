import "server-only";
import { prisma } from "@/lib/prisma";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILURES_PER_IDENTIFIER = 5;
const MAX_FAILURES_PER_IP = 15;

export type LoginGuardResult =
  | { allowed: true }
  | { allowed: false; retryAfterMinutes: number };

/**
 * Brute-force guard for admin login. Counts recent failed attempts by email
 * and by IP fingerprint within a sliding window.
 */
export async function checkLoginRateLimit(
  identifier: string,
  ipHash: string,
): Promise<LoginGuardResult> {
  const since = new Date(Date.now() - WINDOW_MS);

  const [byIdentifier, byIp] = await Promise.all([
    prisma.loginAttempt.count({
      where: { identifier, success: false, createdAt: { gte: since } },
    }),
    prisma.loginAttempt.count({
      where: { ipHash, success: false, createdAt: { gte: since } },
    }),
  ]);

  if (
    byIdentifier >= MAX_FAILURES_PER_IDENTIFIER ||
    byIp >= MAX_FAILURES_PER_IP
  ) {
    return { allowed: false, retryAfterMinutes: Math.ceil(WINDOW_MS / 60000) };
  }
  return { allowed: true };
}

export async function recordLoginAttempt(
  identifier: string,
  ipHash: string,
  success: boolean,
): Promise<void> {
  try {
    await prisma.loginAttempt.create({
      data: { identifier, ipHash, success },
    });
    if (success) {
      // Clear the failure history for this identifier on success.
      await prisma.loginAttempt.deleteMany({
        where: { identifier, success: false },
      });
    }
  } catch (err) {
    console.error("[rate-limit] failed to record login attempt", err);
  }
}

/** Housekeeping: drop attempts older than the window. Call from a cron/route. */
export async function pruneLoginAttempts(): Promise<number> {
  const cutoff = new Date(Date.now() - WINDOW_MS * 4);
  const { count } = await prisma.loginAttempt.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
  return count;
}
