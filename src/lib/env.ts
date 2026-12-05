import "server-only";
import { z } from "zod";

/**
 * Server-side environment validation. Import this only from server code.
 * Fails fast at boot if a required secret is missing or malformed.
 */
const schema = z
  .object({
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    SHADOW_DATABASE_URL: z.string().optional(),
    AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 chars"),
    AUTH_URL: z.string().url().optional(),
    PREVIEW_TOKEN_SECRET: z.string().min(16).optional(),
    NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
    DB_POOL_MAX: z.coerce.number().int().positive().max(50).default(10),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
  })
  .refine((e) => e.NODE_ENV !== "production" || !!e.AUTH_URL, {
    path: ["AUTH_URL"],
    message: "AUTH_URL is required in production (host-header hardening).",
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = parsed.data;

export const isProd = env.NODE_ENV === "production";
