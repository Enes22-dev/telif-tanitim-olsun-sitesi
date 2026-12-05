/**
 * Client-safe result types for admin server actions. No server-only imports —
 * form components import from here.
 */
export type FieldErrors = Record<string, string[] | undefined>;

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

export const idle: ActionResult = { ok: false, error: "" };

export function ok(message = "Kaydedildi."): ActionResult {
  return { ok: true, message };
}

export function fail(error: string, fieldErrors?: FieldErrors): ActionResult {
  return { ok: false, error, fieldErrors };
}

/**
 * Throw this from an adminAction handler to send a specific message back to the
 * user (instead of the generic failure text).
 */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}
