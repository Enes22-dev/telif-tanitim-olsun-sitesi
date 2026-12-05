"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { idle } from "@/lib/admin/action-types";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";
import { updateHours } from "./actions";

export type HourRow = {
  id: string;
  label: string;
  opensAt: string;
  closesAt: string;
  isClosed: boolean;
};

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center border border-accent/60 px-6 py-2.5 text-[0.76rem] uppercase tracking-[0.16em] transition-colors hover:border-accent hover:bg-accent/10 disabled:opacity-50"
    >
      {pending ? "Kaydediliyor…" : "Kaydet"}
    </button>
  );
}

export function HoursEditor({ hours }: { hours: HourRow[] }) {
  const [state, formAction] = useActionState(updateHours, idle);

  return (
    <CollapsibleCard
      title="Çalışma Saatleri"
      description="Gece yarısını geçen kapanışlar için ertesi günün saatini yazın (örn. 05:00)."
      storageKey="hours"
    >
      <form action={formAction} className="mt-2 flex flex-col gap-2">
        {hours.map((h) => (
          <div
            key={h.id}
            className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-3 border-b border-border py-2 text-sm"
          >
            <input type="hidden" name="id" value={h.id} />
            <span className="text-text-soft">{h.label}</span>
            <input
              type="time"
              name="opensAt"
              defaultValue={h.opensAt}
              className="border border-border bg-surface px-2 py-1.5 text-text"
              aria-label={`${h.label} açılış`}
            />
            <input
              type="time"
              name="closesAt"
              defaultValue={h.closesAt}
              className="border border-border bg-surface px-2 py-1.5 text-text"
              aria-label={`${h.label} kapanış`}
            />
            <label className="flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                name="closed"
                value={h.id}
                defaultChecked={h.isClosed}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              Kapalı
            </label>
          </div>
        ))}

        <div className="flex flex-wrap items-center gap-3 pt-3">
          <SaveButton />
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
