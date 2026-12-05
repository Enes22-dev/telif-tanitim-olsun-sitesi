"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { idle, type ActionResult } from "@/lib/admin/action-types";
import { ToggleField } from "@/components/admin/form/fields";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";
import type { I18nBag } from "@/lib/i18n";
import { updateValue } from "./actions";

export type ValueRow = {
  id: string;
  title: string;
  description: string;
  isActive: boolean;
  i18n: I18nBag | null;
};

function Feedback({ state }: { state: ActionResult }) {
  if (state.ok && state.message)
    return <p className="text-xs text-emerald-400">{state.message}</p>;
  if (!state.ok && state.error)
    return <p className="text-xs text-red-400">{state.error}</p>;
  return null;
}

function Btn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:border-border-strong disabled:opacity-50"
    >
      {pending ? "…" : label}
    </button>
  );
}

function Row({ value }: { value: ValueRow }) {
  const [editState, editAction] = useActionState(updateValue, idle);
  return (
    <li className="border border-border p-4">
      <form action={editAction} className="flex flex-col gap-3">
        <input type="hidden" name="id" value={value.id} />
        <TranslatableField
          label="Başlık"
          name="title"
          defaultValue={value.title}
          i18n={value.i18n}
        />
        <TranslatableTextArea
          label="Açıklama"
          name="description"
          defaultValue={value.description}
          i18n={value.i18n}
          rows={2}
          maxLength={200}
          hint="1–2 kısa cümle."
        />
        <ToggleField
          label="Aktif"
          name="isActive"
          defaultChecked={value.isActive}
        />
        <div className="flex items-center gap-3">
          <Btn label="Güncelle" />
          <Feedback state={editState} />
        </div>
      </form>
    </li>
  );
}

export function ValueManager({ values }: { values: ValueRow[] }) {
  return (
    <CollapsibleCard
      title="Marka Değerleri"
      description="Footer’dan önce görünen dört değer. Başlık, açıklama ve görünürlüğünü düzenleyin — ikonlar kod ile çizilir."
      storageKey="home-values"
    >
      <ul className="mt-2 flex flex-col gap-3">
        {values.map((v) => (
          <Row key={v.id} value={v} />
        ))}
        {values.length === 0 && (
          <li className="text-sm text-muted">Değer bulunamadı.</li>
        )}
      </ul>
    </CollapsibleCard>
  );
}
