"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn } from "@/lib/auth";
import { safeInternalPath } from "@/lib/safe-redirect";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
  callbackUrl: z.string().optional(),
});

export type LoginState = { error: string | null };

function safeCallback(raw: string | undefined): string {
  const path = safeInternalPath(raw, "/admin", { allowAdmin: true });
  return path.startsWith("/admin") ? path : "/admin";
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    callbackUrl: formData.get("callbackUrl") ?? undefined,
  });

  if (!parsed.success) {
    return { error: "E-posta veya parola geçersiz." };
  }

  const redirectTo = safeCallback(parsed.data.callbackUrl);

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo,
    });
    return { error: null };
  } catch (err) {
    // authorize() in src/lib/auth.ts records the audit entry for the attempt.
    if (err instanceof AuthError) {
      return { error: "E-posta veya parola hatalı." };
    }
    throw err; // redirect() throws here on success — must propagate
  }
}
