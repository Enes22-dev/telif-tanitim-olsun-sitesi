import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { AdminForm } from "@/components/admin/form/AdminForm";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import { RICH_TEXT_HINT } from "@/lib/admin/rich-text";
import type { I18nBag } from "@/lib/i18n";
import { MediaOptionsProvider } from "@/components/admin/form/MediaField";
import { getMediaOptions } from "@/lib/media/options";
import { AboutSectionManager } from "./AboutSectionManager";
import { updateAboutPage } from "./actions";

export default async function AdminAbout() {
  await requireUser();

  const [about, mediaOptions] = await Promise.all([
    prisma.aboutPage.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
      include: { sections: { orderBy: { order: "asc" } } },
    }),
    getMediaOptions(),
  ]);

  return (
    <MediaOptionsProvider options={mediaOptions}>
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow mb-2">İçerik</p>
        <h1 className="text-3xl">Hakkımızda</h1>
        <p className="mt-2 max-w-xl text-sm text-text-soft">
          Hakkımızda sayfasının arka planı “Arkaplanlar” ekranından ayarlanır ve
          tüm sayfayı kaplar.{" "}
          <Link
            href="/hakkimizda"
            target="_blank"
            className="underline underline-offset-2 hover:text-text"
          >
            Sayfayı aç ↗
          </Link>
        </p>
      </div>

      <AdminForm
        title="Giriş"
        action={updateAboutPage}
        description="Sayfanın başında görünen başlık ve giriş metni."
      >
        <TranslatableField
          label="Başlık"
          name="title"
          defaultValue={about.title}
          i18n={(about.i18n ?? null) as I18nBag | null}
          required
        />
        <TranslatableField
          label="Alt başlık"
          name="subtitle"
          defaultValue={about.subtitle}
          i18n={(about.i18n ?? null) as I18nBag | null}
        />
        <TranslatableTextArea
          label="Giriş metni"
          name="introHtml"
          defaultValue={about.introHtml}
          i18n={(about.i18n ?? null) as I18nBag | null}
          rows={6}
          hint={RICH_TEXT_HINT}
        />
      </AdminForm>

      <AboutSectionManager
        key={about.sections.map((s) => s.id).join(",")}
        sections={about.sections.map((s) => ({
          id: s.id,
          title: s.title,
          bodyHtml: s.bodyHtml,
          imageId: s.imageId,
          mobileImageId: s.mobileImageId,
          alignment: s.alignment,
          isActive: s.isActive,
          i18n: (s.i18n ?? null) as I18nBag | null,
        }))}
      />
    </div>
    </MediaOptionsProvider>
  );
}
