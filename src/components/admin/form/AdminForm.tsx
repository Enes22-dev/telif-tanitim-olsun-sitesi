"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { idle } from "@/lib/admin/action-types";
import type { ActionResult, FieldErrors } from "@/lib/admin/action-types";
import { FieldErrorsProvider } from "./context";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";

type ServerAction = (
  prev: ActionResult,
  formData: FormData,
) => Promise<ActionResult>;

function SubmitBar({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center border border-accent/60 px-6 py-2.5 text-[0.76rem] uppercase tracking-[0.16em] transition-colors hover:border-accent hover:bg-accent/10 disabled:opacity-50"
    >
      {pending ? "Kaydediliyor…" : label}
    </button>
  );
}

/**
 * Section card + form around a server action, with inline success/error
 * feedback. Field-level errors from the last result reach the fields via
 * context (see ./context) — children are plain JSX so a Server Component can
 * compose them.
 */
export function AdminForm({
  title,
  description,
  action,
  submitLabel = "Kaydet",
  storageKey,
  defaultOpen = false,
  children,
}: {
  title: string;
  description?: string;
  action: ServerAction;
  submitLabel?: string;
  storageKey?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [state, formAction] = useActionState(action, idle);
  const fieldErrors: FieldErrors =
    !state.ok && state.fieldErrors ? state.fieldErrors : {};

  return (
    <CollapsibleCard
      title={title}
      description={description}
      storageKey={storageKey ?? title}
      defaultOpen={defaultOpen}
    >
      <form action={formAction} className="mt-1 flex flex-col gap-4">
        <FieldErrorsProvider value={fieldErrors}>{children}</FieldErrorsProvider>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <SubmitBar label={submitLabel} />
          {state.ok && state.message && (
            <p role="status" className="text-sm text-emerald-400">
              {state.message}
            </p>
          )}
          {!state.ok && state.error && (
            <p role="alert" className="text-sm text-red-400">
              {state.error}
            </p>
          )}
        </div>
      </form>
    </CollapsibleCard>
  );
}
