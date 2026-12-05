"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { idle, type ActionResult } from "@/lib/admin/action-types";
import { TextField, ToggleField } from "@/components/admin/form/fields";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";
import {
  addPhone,
  deletePhone,
  reorderPhones,
  updatePhone,
} from "./actions";

export type PhoneRow = {
  id: string;
  displayNumber: string;
  internationalNumber: string;
  label: string | null;
  isActive: boolean;
};

function Feedback({ state }: { state: ActionResult }) {
  if (state.ok && state.message)
    return <p className="text-xs text-emerald-400">{state.message}</p>;
  if (!state.ok && state.error)
    return <p className="text-xs text-red-400">{state.error}</p>;
  return null;
}

function SubmitButton({ label }: { label: string }) {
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

function PhoneItem({
  phone,
  index,
  total,
  onMove,
}: {
  phone: PhoneRow;
  index: number;
  total: number;
  onMove: (from: number, dir: -1 | 1) => void;
}) {
  const [editState, editAction] = useActionState(updatePhone, idle);
  const [delState, delAction] = useActionState(deletePhone, idle);

  return (
    <li className="border border-border p-4">
      <form action={editAction} className="flex flex-col gap-3">
        <input type="hidden" name="id" value={phone.id} />
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label="Görünen numara"
            name="displayNumber"
            defaultValue={phone.displayNumber}
            hint="Boşsa otomatik biçimlenir."
          />
          <TextField
            label="Aranacak numara"
            name="internationalNumber"
            defaultValue={phone.internationalNumber}
            hint="Başında 0 olmadan: 533 277 40 50"
            required
          />
          <TextField
            label="Etiket"
            name="label"
            defaultValue={phone.label}
            placeholder="Rezervasyon"
          />
        </div>
        <ToggleField
          label="Aktif (sitede görünür)"
          name="isActive"
          defaultChecked={phone.isActive}
        />
        <div className="flex flex-wrap items-center gap-2">
          <SubmitButton label="Güncelle" />
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            className="border border-border px-2 py-1.5 text-xs disabled:opacity-30"
            aria-label="Yukarı taşı"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            className="border border-border px-2 py-1.5 text-xs disabled:opacity-30"
            aria-label="Aşağı taşı"
          >
            ↓
          </button>
          <Feedback state={editState} />
        </div>
      </form>

      <form action={delAction} className="mt-2">
        <input type="hidden" name="id" value={phone.id} />
        <button
          type="submit"
          className="text-xs uppercase tracking-[0.14em] text-red-400/80 hover:text-red-400"
        >
          Sil
        </button>
        <Feedback state={delState} />
      </form>
    </li>
  );
}

export function PhoneManager({ phones }: { phones: PhoneRow[] }) {
  // Parent remounts this component (via `key`) when the phone set changes,
  // so local reorder state initialises cleanly from props.
  const [order, setOrder] = useState(phones);
  const [addState, addAction] = useActionState(addPhone, idle);
  const [reorderState, reorderAction] = useActionState(reorderPhones, idle);

  function move(from: number, dir: -1 | 1) {
    const to = from + dir;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[from], next[to]] = [next[to]!, next[from]!];
    setOrder(next);
  }

  const dirty = order.map((p) => p.id).join(",") !== phones.map((p) => p.id).join(",");

  return (
    <CollapsibleCard
      title="Telefon Numaraları"
      description="Her numara sitede ayrı bir tıklanabilir tel: bağlantısıdır. İlk sıradaki numara ana “Hemen Ara” butonunu belirler."
      storageKey="phones"
    >
      <ul className="mt-2 flex flex-col gap-3">
        {order.map((phone, i) => (
          <PhoneItem
            key={phone.id}
            phone={phone}
            index={i}
            total={order.length}
            onMove={move}
          />
        ))}
        {order.length === 0 && (
          <li className="text-sm text-muted">Henüz numara yok.</li>
        )}
      </ul>

      {dirty && (
        <form action={reorderAction} className="mt-3">
          {order.map((p) => (
            <input key={p.id} type="hidden" name="id" value={p.id} />
          ))}
          <SubmitButton label="Sıralamayı kaydet" />
          <Feedback state={reorderState} />
        </form>
      )}

      <form
        action={addAction}
        className="mt-6 flex flex-col gap-3 border-t border-border pt-5"
      >
        <h3 className="text-sm uppercase tracking-[0.14em] text-muted">
          Numara ekle
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField label="Görünen numara" name="displayNumber" placeholder="0533 277 40 50" />
          <TextField
            label="Aranacak numara"
            name="internationalNumber"
            hint="Başında 0 olmadan: 533 277 40 50"
            required
          />
          <TextField label="Etiket" name="label" placeholder="Rezervasyon" />
        </div>
        <ToggleField label="Aktif" name="isActive" defaultChecked />
        <div className="flex items-center gap-3">
          <SubmitButton label="Ekle" />
          <Feedback state={addState} />
        </div>
      </form>
    </CollapsibleCard>
  );
}
