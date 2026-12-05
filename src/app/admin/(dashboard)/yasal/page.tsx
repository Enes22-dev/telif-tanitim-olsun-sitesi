import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { AdminForm } from "@/components/admin/form/AdminForm";
import { TextField, SelectField } from "@/components/admin/form/fields";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import { RICH_TEXT_HINT } from "@/lib/admin/rich-text";
import type { I18nBag } from "@/lib/i18n";
import { LEGAL_SLUGS, LEGAL_TITLES } from "@/lib/legal";
import { updateLegalPage } from "./actions";

function toDateInput(d: Date | null): string {
  return d ? d.toISOString().slice(0, 10) : "";
}

export default async function AdminLegal() {
  await requireUser();

  const rows = await prisma.legalPage.findMany({
    where: { slug: { in: [...LEGAL_SLUGS] } },
  });
  const bySlug = new Map(rows.map((r) => [r.slug, r]));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow mb-2">İçerik</p>
        <h1 className="text-3xl">Yasal Metinler</h1>
        <p className="mt-2 max-w-xl text-sm text-text-soft">
          Her metin ayrı yönetilir. “Taslak” durumundaki metinler sitede
          yayınlanmış içerik yerine bilgilendirme gösterir.
        </p>
      </div>

      {LEGAL_SLUGS.map((slug) => {
        const row = bySlug.get(slug);
        const published = row?.status === "PUBLISHED";
        return (
          <AdminForm
            key={slug}
            title={LEGAL_TITLES[slug]}
            action={updateLegalPage}
            description={`/${slug} · ${
              published ? "Yayında" : "Taslak"
            }`}
            submitLabel={published ? "Kaydet" : "Kaydet"}
          >
            <input type="hidden" name="slug" value={slug} />
            <TranslatableField
              label="Başlık"
              name="title"
              defaultValue={row?.title ?? LEGAL_TITLES[slug]}
              i18n={(row?.i18n ?? null) as I18nBag | null}
              required
            />
            <TranslatableField
              label="Alt başlık"
              name="subtitle"
              defaultValue={row?.subtitle ?? ""}
              i18n={(row?.i18n ?? null) as I18nBag | null}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Durum"
                name="status"
                defaultValue={row?.status ?? "DRAFT"}
                options={[
                  { value: "DRAFT", label: "Taslak (sitede gizli)" },
                  { value: "PUBLISHED", label: "Yayında" },
                ]}
              />
              <TextField
                label="Yürürlük tarihi"
                name="effectiveDate"
                type="date"
                defaultValue={toDateInput(row?.effectiveDate ?? null)}
              />
            </div>
            <TranslatableTextArea
              label="İçerik"
              name="bodyHtml"
              defaultValue={row?.bodyHtml ?? ""}
              i18n={(row?.i18n ?? null) as I18nBag | null}
              rows={12}
              hint={RICH_TEXT_HINT}
            />
            <p className="text-xs text-muted">
              <Link
                href={`/admin/preview?to=/${slug}`}
                target="_blank"
                className="underline underline-offset-2 hover:text-text"
              >
                Taslağı önizle ↗
              </Link>
              {" · "}
              <Link
                href={`/${slug}`}
                target="_blank"
                className="underline underline-offset-2 hover:text-text"
              >
                Yayındaki hali
              </Link>
            </p>
          </AdminForm>
        );
      })}
    </div>
  );
}
