"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { idle, type ActionResult } from "@/lib/admin/action-types";
import {
  SelectField,
  TextField,
  ToggleField,
} from "@/components/admin/form/fields";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import { FieldErrorsProvider } from "@/components/admin/form/context";
import { MediaField } from "@/components/admin/form/MediaField";
import { CollapsibleCard } from "@/components/admin/CollapsibleCard";
import type { I18nBag } from "@/lib/i18n";
import { RICH_TEXT_HINT } from "@/lib/admin/rich-text";
import {
  createSection,
  deleteSection,
  reorderSections,
  updateSection,
} from "./actions";

export type SectionRow = {
  id: string;
  title: string;
  subtitle: string;
  bodyHtml: string;
  imageId: string | null;
  mobileImageId: string | null;
  videoId: string | null;
  alignment: "IMAGE_LEFT" | "IMAGE_RIGHT";
  animation: string;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
  ctaEnabled: boolean;
  ctaLabel: string | null;
  ctaType: string | null;
  ctaHref: string | null;
  ctaTarget: string;
  i18n: I18nBag | null;
};

const ALIGN_OPTS = [
  { value: "IMAGE_RIGHT", label: "Görsel sağda / yazı solda" },
  { value: "IMAGE_LEFT", label: "Görsel solda / yazı sağda" },
];
const ANIM_OPTS = [
  { value: "FADE_UP", label: "Aşağıdan belir" },
  { value: "FADE", label: "Belir" },
  { value: "CLIP_REVEAL", label: "Maskeyle aç" },
  { value: "SCALE", label: "Yakınlaş" },
  { value: "SLIDE", label: "Kaydır" },
  { value: "PARALLAX", label: "Parallax" },
  { value: "NONE", label: "Animasyon yok" },
];
const CTA_TYPE_OPTS = [
  { value: "INTERNAL", label: "Site içi sayfa" },
  { value: "EXTERNAL", label: "Harici adres" },
  { value: "PHONE", label: "Telefon" },
  { value: "SCROLL", label: "Sayfa içine kaydır" },
];
const INTERNAL_ROUTE_OPTS = [
  { value: "/", label: "Ana Sayfa (/)" },
  { value: "/hakkimizda", label: "Hakkımızda" },
  { value: "/rezervasyon", label: "Rezervasyon" },
  { value: "/kvkk", label: "KVKK" },
  { value: "/kgkk", label: "KGKK" },
  { value: "/aydinlatma-metni", label: "Aydınlatma Metni" },
  { value: "/gizlilik-politikasi", label: "Gizlilik Politikası" },
  { value: "/cerez-politikasi", label: "Çerez Politikası" },
];
const STATUS_OPTS = [
  { value: "DRAFT", label: "Taslak (sitede gizli)" },
  { value: "PUBLISHED", label: "Yayında" },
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

function SectionFields({ section }: { section?: SectionRow }) {
  const [ctaOn, setCtaOn] = useState(section?.ctaEnabled ?? false);
  const [ctaType, setCtaType] = useState(section?.ctaType ?? "INTERNAL");
  return (
    <>
      <TranslatableField
        label="Başlık"
        name="title"
        defaultValue={section?.title}
        i18n={section?.i18n}
      />
      <TranslatableField
        label="Üst etiket (küçük başlık)"
        name="subtitle"
        defaultValue={section?.subtitle}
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
      <MediaField
        name="videoId"
        label="Video (isteğe bağlı)"
        kind="VIDEO"
        defaultId={section?.videoId}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Yerleşim"
          name="alignment"
          defaultValue={section?.alignment ?? "IMAGE_RIGHT"}
          options={ALIGN_OPTS}
        />
        <SelectField
          label="Animasyon"
          name="animation"
          defaultValue={section?.animation ?? "FADE_UP"}
          options={ANIM_OPTS}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Durum"
          name="status"
          defaultValue={section?.status ?? "PUBLISHED"}
          options={STATUS_OPTS}
        />
        <ToggleField
          label="Etkin"
          name="isActive"
          hint="Kapalıysa yayında olsa bile gösterilmez."
          defaultChecked={section?.isActive ?? true}
        />
      </div>

      <fieldset className="border border-border p-4">
        <legend className="px-1 text-xs uppercase tracking-[0.14em] text-muted">
          Buton (CTA)
        </legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="ctaEnabled"
            checked={ctaOn}
            onChange={(e) => setCtaOn(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Bu bölümde buton göster
        </label>
        {ctaOn && (
          <div className="mt-3 flex flex-col gap-3">
            <TextField
              label="Buton metni"
              name="ctaLabel"
              defaultValue={section?.ctaLabel ?? ""}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="text-muted">Buton türü</span>
                <select
                  name="ctaType"
                  value={ctaType}
                  onChange={(e) => setCtaType(e.target.value)}
                  className="border border-border bg-surface px-3 py-2.5 text-sm text-text outline-none focus-visible:border-accent"
                >
                  {CTA_TYPE_OPTS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>

              {ctaType === "INTERNAL" ? (
                <SelectField
                  key="cta-internal"
                  label="Sayfa"
                  name="ctaHref"
                  defaultValue={section?.ctaHref ?? "/rezervasyon"}
                  options={INTERNAL_ROUTE_OPTS}
                />
              ) : ctaType === "EXTERNAL" ? (
                <TextField
                  key="cta-external"
                  label="Adres"
                  name="ctaHref"
                  defaultValue={section?.ctaHref ?? ""}
                  placeholder="telif-tanitim-olsun-sitesi.example"
                  hint="https:// otomatik eklenir."
                />
              ) : ctaType === "PHONE" ? (
                <TextField
                  key="cta-phone"
                  label="Telefon"
                  name="ctaHref"
                  defaultValue={(section?.ctaHref ?? "").replace(/^tel:/, "")}
                  placeholder="533 277 40 50"
                  hint="Başında 0 olmadan yazın."
                />
              ) : (
                <TextField
                  key="cta-scroll"
                  label="Bölüm bağlantısı"
                  name="ctaHref"
                  defaultValue={section?.ctaHref ?? ""}
                  placeholder="#menu"
                  hint="Sayfadaki bir bölümün #kimliği."
                />
              )}
            </div>
            {ctaType === "EXTERNAL" && (
              <SelectField
                label="Açılış"
                name="ctaTarget"
                defaultValue={section?.ctaTarget ?? "BLANK"}
                options={[
                  { value: "BLANK", label: "Yeni sekmede" },
                  { value: "SELF", label: "Aynı sekmede" },
                ]}
              />
            )}
            {ctaType !== "EXTERNAL" && (
              <input type="hidden" name="ctaTarget" value="SELF" />
            )}
          </div>
        )}
      </fieldset>
    </>
  );
}

function SectionItem({
  section,
  index,
  total,
  onMove,
}: {
  section: SectionRow;
  index: number;
  total: number;
  onMove: (i: number, dir: -1 | 1) => void;
}) {
  const [editState, editAction] = useActionState(updateSection, idle);
  const [delState, delAction] = useActionState(deleteSection, idle);
  const [open, setOpen] = useState(false);
  const errs = !editState.ok && editState.fieldErrors ? editState.fieldErrors : {};

  return (
    <li className="border border-border">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">{index + 1}.</span>
          <span className="text-sm text-text">
            {section.title || "(başlıksız bölüm)"}
          </span>
          <span
            className={`text-[0.65rem] uppercase tracking-[0.14em] ${
              section.status === "PUBLISHED" && section.isActive
                ? "text-emerald-400"
                : "text-muted"
            }`}
          >
            {section.status === "PUBLISHED"
              ? section.isActive
                ? "Yayında"
                : "Yayında · gizli"
              : "Taslak"}
          </span>
        </div>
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
            <FieldErrorsProvider value={errs}>
              <SectionFields section={section} />
            </FieldErrorsProvider>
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

export function SectionManager({ sections }: { sections: SectionRow[] }) {
  const [order, setOrder] = useState(sections);
  const [addState, addAction] = useActionState(createSection, idle);
  const [reorderState, reorderAction] = useActionState(reorderSections, idle);
  const addErrs = !addState.ok && addState.fieldErrors ? addState.fieldErrors : {};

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
      title="İçerik Bölümleri"
      description="Ana sayfada hero’dan sonra gelen dönüşümlü yazı/görsel bölümleri. Görsel yerine video seçilirse bölümde video oynar."
      storageKey="home-sections"
    >
      <ul className="mt-2 flex flex-col gap-3">
        {order.map((s, i) => (
          <SectionItem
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
          <FieldErrorsProvider value={addErrs}>
            <SectionFields />
          </FieldErrorsProvider>
          <div className="flex items-center gap-3">
            <SubmitButton label="Bölüm ekle" />
            <Feedback state={addState} />
          </div>
        </form>
      </div>
    </CollapsibleCard>
  );
}
