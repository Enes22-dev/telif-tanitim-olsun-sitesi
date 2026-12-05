"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { idle, type ActionResult } from "@/lib/admin/action-types";
import { SelectField, ToggleField } from "@/components/admin/form/fields";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import { MediaField } from "@/components/admin/form/MediaField";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";
import { RICH_TEXT_HINT } from "@/lib/admin/rich-text";
import type { I18nBag } from "@/lib/i18n";
import {
  createAboutSection,
  deleteAboutSection,
  reorderAboutSections,
  updateAboutSection,
} from "./actions";

export type AboutSectionRow = {
  id: string;
  title: string;
  bodyHtml: string;
  imageId: string | null;
  mobileImageId: string | null;
  alignment: "IMAGE_LEFT" | "IMAGE_RIGHT";
  isActive: boolean;
  i18n: I18nBag | null;
};

const ALIGN_OPTS = [
  { value: "IMAGE_RIGHT", label: "Görsel sağda / yazı solda" },
  { value: "IMAGE_LEFT", label: "Görsel solda / yazı sağda" },
];

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center border border-accent/60 px-5 py-2 text-xs uppercase tracking-[0.16em] transition-colors hover:border-accent hover:bg-accent/10 disabled:opacity-50"
    >
      {pending ? "…" : label}
    </button>
  );
}

function Feedback({ state }: { state: ActionResult }) {
  if (state.ok && state.message)
    return <span className="text-xs text-emerald-400">{state.message}</span>;
  if (!state.ok && state.error)
    return <span className="text-xs text-red-400">{state.error}</span>;
  return null;
}

function Fields({ section }: { section?: AboutSectionRow }) {
  return (
    <>
      <TranslatableField
        label="Başlık"
        name="title"
        defaultValue={section?.title}
        i18n={section?.i18n}
      />
      <TranslatableTextArea
        label="Metin"
        name="bodyHtml"
        defaultValue={section?.bodyHtml}
        i18n={section?.i18n}
        rows={5}
        hint={RICH_TEXT_HINT}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <MediaField
          name="imageId"
          label="Görsel"
          kind="IMAGE"
          defaultId={section?.imageId}
        />
        <MediaField
          name="mobileImageId"
          label="Mobil görsel"
          kind="IMAGE"
          defaultId={section?.mobileImageId}
          hint="Boşsa masaüstü görseli kullanılır."
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Yerleşim"
          name="alignment"
          defaultValue={section?.alignment ?? "IMAGE_RIGHT"}
          options={ALIGN_OPTS}
        />
        <ToggleField
          label="Etkin"
          name="isActive"
          defaultChecked={section?.isActive ?? true}
        />
      </div>
    </>
  );
}

function Item({
  section,
  index,
  total,
  onMove,
}: {
  section: AboutSectionRow;
  index: number;
  total: number;
  onMove: (i: number, dir: -1 | 1) => void;
}) {
  const [editState, editAction] = useActionState(updateAboutSection, idle);
  const [delState, delAction] = useActionState(deleteAboutSection, idle);
  const [open, setOpen] = useState(false);

  return (
    <li className="border border-border">
      <div className="flex items-center justify-between gap-2 p-4">
        <span className="text-sm text-text">
          <span className="mr-2 text-xs text-muted">{index + 1}.</span>
          {section.title || "(başlıksız)"}
          {!section.isActive && (
            <span className="ml-2 text-[0.65rem] uppercase tracking-[0.14em] text-muted">
              gizli
            </span>
          )}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            className="border border-border px-2 py-1 text-xs disabled:opacity-30"
            aria-label="Yukarı"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            className="border border-border px-2 py-1 text-xs disabled:opacity-30"
            aria-label="Aşağı"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="border border-border px-3 py-1 text-xs uppercase tracking-[0.14em]"
          >
            {open ? "Kapat" : "Düzenle"}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border p-4">
          <form action={editAction} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={section.id} />
            <Fields section={section} />
            <div className="flex items-center gap-3">
              <SubmitButton label="Kaydet" />
              <Feedback state={editState} />
            </div>
          </form>
          <form action={delAction} className="mt-3">
            <input type="hidden" name="id" value={section.id} />
            <button
              type="submit"
              className="text-xs uppercase tracking-[0.14em] text-red-400/80 hover:text-red-400"
            >
              Bölümü sil
            </button>
            <Feedback state={delState} />
          </form>
        </div>
      )}
    </li>
  );
}

export function AboutSectionManager({
  sections,
}: {
  sections: AboutSectionRow[];
}) {
  const [order, setOrder] = useState(sections);
  const [addState, addAction] = useActionState(createAboutSection, idle);
  const [reorderState, reorderAction] = useActionState(
    reorderAboutSections,
    idle,
  );

  function move(i: number, dir: -1 | 1) {
    const to = i + dir;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[i], next[to]] = [next[to]!, next[i]!];
    setOrder(next);
  }
  const dirty =
    order.map((s) => s.id).join(",") !== sections.map((s) => s.id).join(",");

  return (
    <CollapsibleCard
      title="Bölümler"
      description="Giriş metninden sonra gelen yazı/görsel bölümleri."
      storageKey="about-sections"
    >
      <ul className="mt-2 flex flex-col gap-3">
        {order.map((s, i) => (
          <Item
            key={s.id}
            section={s}
            index={i}
            total={order.length}
            onMove={move}
          />
        ))}
        {order.length === 0 && (
          <li className="text-sm text-muted">Henüz bölüm yok.</li>
        )}
      </ul>

      {dirty && (
        <form action={reorderAction} className="mt-3">
          {order.map((s) => (
            <input key={s.id} type="hidden" name="id" value={s.id} />
          ))}
          <SubmitButton label="Sıralamayı kaydet" />
          <Feedback state={reorderState} />
        </form>
      )}

      <div className="mt-6 border-t border-border pt-5">
        <h3 className="text-sm uppercase tracking-[0.14em] text-accent-strong">
          Yeni bölüm ekle
        </h3>
        <form
          action={addAction}
          className="mt-4 flex flex-col gap-4"
          key={addState.ok ? addState.message : "add"}
        >
          <Fields />
          <div className="flex items-center gap-3">
            <SubmitButton label="Bölüm ekle" />
            <Feedback state={addState} />
          </div>
        </form>
      </div>
    </CollapsibleCard>
  );
}
