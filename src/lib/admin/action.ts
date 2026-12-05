import "server-only";
import { z } from "zod";
import { assertRole, AuthorizationError, type SessionUser } from "@/lib/authz";
import { recordAudit } from "@/lib/audit";
import { stripHtml } from "@/lib/sanitize";
import type { Role } from "@/generated/prisma/enums";
import {
  fail,
  ok,
  UserFacingError,
  type ActionResult,
} from "@/lib/admin/action-types";

export { fail, ok, idle, UserFacingError } from "@/lib/admin/action-types";
export type { ActionResult, FieldErrors } from "@/lib/admin/action-types";

/**
 * Wrap an admin mutation: enforce the minimum role server-side, validate the
 * payload, run the handler, and write an audit entry. Any thrown error becomes
 * a safe ActionResult (details go to the server log, not the client).
 */
export function adminAction<S extends z.ZodType>(opts: {
  role: Role;
  schema: S;
  action: string;
  resource?: string;
  handler: (
    data: z.infer<S>,
    ctx: { user: SessionUser },
  ) => Promise<{ message?: string; resourceId?: string; meta?: Record<string, unknown> }>;
}) {
  return async (
    _prev: ActionResult,
    formData: FormData,
  ): Promise<ActionResult> => {
    let user: SessionUser;
    try {
      user = await assertRole(opts.role);
    } catch (err) {
      if (err instanceof AuthorizationError) {
        return fail("Bu işlem için yetkiniz yok.");
      }
      throw err;
    }

    const raw = stripMarkup(formToObject(formData));
    const parsed = opts.schema.safeParse(raw);
    if (!parsed.success) {
      return fail("Lütfen alanları kontrol edin.", z.flattenError(parsed.error).fieldErrors);
    }

    try {
      const result = await opts.handler(parsed.data, { user });
      await recordAudit({
        action: opts.action,
        actorId: user.id,
        actorEmail: user.email,
        resource: opts.resource ?? null,
        resourceId: result.resourceId ?? null,
        metadata: result.meta ?? null,
      });
      return ok(result.message ?? "Kaydedildi.");
    } catch (err) {
      if (err instanceof UserFacingError) {
        await recordAudit({
          action: opts.action,
          actorId: user.id,
          actorEmail: user.email,
          resource: opts.resource ?? null,
          result: "FAILURE",
          metadata: { reason: err.message },
        });
        return fail(err.message);
      }
      console.error(`[admin:${opts.action}]`, err);
      await recordAudit({
        action: opts.action,
        actorId: user.id,
        actorEmail: user.email,
        resource: opts.resource ?? null,
        result: "FAILURE",
      });
      return fail("İşlem tamamlanamadı. Lütfen tekrar deneyin.");
    }
  };
}

/**
 * Fields whose value is HTML / an embed snippet by design — these get their own
 * dedicated sanitizer in the handler, so leave the raw markup alone here.
 */
const MARKUP_FIELDS = new Set([
  "bodyHtml",
  "descriptionHtml",
  "introHtml",
  "mapEmbedUrl",
]);

/**
 * Strip every tag / stray angle bracket from plain-text fields before they are
 * validated or stored. Admin text inputs are meant for words, not markup — no
 * `<script>`, no HTML, no exceptions outside {@link MARKUP_FIELDS}.
 */
function stripMarkup(raw: Record<string, unknown>): Record<string, unknown> {
  const clean = (k: string, v: unknown): unknown =>
    typeof v === "string" && !MARKUP_FIELDS.has(k) ? stripHtml(v) : v;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    out[k] = Array.isArray(v) ? v.map((item) => clean(k, item)) : clean(k, v);
  }
  return out;
}

/**
 * FormData -> plain object. Repeated keys become arrays. Dotted translation
 * keys (`i18n.en.title`, `i18n.ar.bodyHtml`) are collected into a nested
 * `{ i18n: { en: {…}, ar: {…} } }` object for the schema to normalize.
 */
function formToObject(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$ACTION")) continue;

    const t = /^i18n\.(en|ar)\.([A-Za-z][A-Za-z0-9]{0,40})$/.exec(key);
    if (t) {
      const [, locale, field] = t;
      if (field === "constructor" || field === "prototype") continue;
      const bag = (out.i18n ??= Object.create(null)) as Record<
        string,
        Record<string, unknown>
      >;
      (bag[locale!] ??= Object.create(null))[field!] = value;
      continue;
    }

    if (key in out) {
      const existing = out[key];
      if (Array.isArray(existing)) existing.push(value);
      else out[key] = [existing, value];
    } else {
      out[key] = value;
    }
  }
  return out;
}

