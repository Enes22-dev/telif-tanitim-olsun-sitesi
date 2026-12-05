import "server-only";
import { prisma } from "@/lib/prisma";
import { getClientIp, getUserAgent, hashIp } from "@/lib/request";
import type { AuditResult } from "@/generated/prisma/enums";

type AuditInput = {
  action: string;
  actorId?: string | null;
  actorEmail?: string | null;
  resource?: string | null;
  resourceId?: string | null;
  result?: AuditResult;
  metadata?: Record<string, unknown> | null;
};

/**
 * Write an audit-log entry for a critical admin operation.
 * Never throws — audit failures must not break the underlying action, but they
 * are logged to the server console for investigation.
 */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    const [ip, userAgent] = await Promise.all([
      getClientIp(),
      getUserAgent(),
    ]);
    await prisma.auditLog.create({
      data: {
        action: input.action,
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        resource: input.resource ?? null,
        resourceId: input.resourceId ?? null,
        result: input.result ?? "SUCCESS",
        ipHash: ip === "unknown" ? null : hashIp(ip),
        userAgent: userAgent?.slice(0, 512) ?? null,
        metadata: (input.metadata ?? undefined) as never,
      },
    });
  } catch (err) {
    console.error("[audit] failed to record entry", input.action, err);
  }
}
