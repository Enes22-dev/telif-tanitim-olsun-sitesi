"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = { error: null };

export function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/admin";
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-muted">E-posta</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          className="border border-border bg-surface px-3 py-2.5 text-text outline-none focus-visible:border-accent"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-muted">Parola</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          className="border border-border bg-surface px-3 py-2.5 text-text outline-none focus-visible:border-accent"
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 inline-flex items-center justify-center border border-accent/60 px-6 py-3 text-[0.78rem] uppercase tracking-[0.18em] transition-colors hover:border-accent hover:bg-accent/10 disabled:opacity-50"
      >
        {pending ? "Giriş yapılıyor…" : "Giriş Yap"}
      </button>
    </form>
  );
}
