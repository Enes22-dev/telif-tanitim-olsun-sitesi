import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { AdminForm } from "@/components/admin/form/AdminForm";
import { ToggleField } from "@/components/admin/form/fields";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import {
  MediaField,
  MediaOptionsProvider,
} from "@/components/admin/form/MediaField";
import type { I18nBag } from "@/lib/i18n";
import { getMediaOptions } from "@/lib/media/options";
import { ensureHomepageValues } from "@/lib/content";
import { SectionManager, type SectionRow } from "./SectionManager";
import { ValueManager } from "./ValueManager";
import {
  updateHero,
  updateHomeIntro,
  updateHomeReserve,
  updateMenuPreview,
} from "./actions";

export default async function AdminHomepage() {
  await requireUser();

  const [hero, sections, values, mediaOptions] = await Promise.all([
    prisma.hero.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    }),
    prisma.homepageSection.findMany({ orderBy: { order: "asc" } }),
    ensureHomepageValues(),
    getMediaOptions(),
  ]);

  const heroI18n = (hero.i18n ?? null) as I18nBag | null;

  const sectionRows: SectionRow[] = sections.map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.subtitle,
    bodyHtml: s.bodyHtml,
    imageId: s.imageId,
    mobileImageId: s.mobileImageId,
    videoId: s.videoId,
    alignment: s.alignment,
    animation: s.animation,
    isActive: s.isActive,
    status: s.status,
    ctaEnabled: s.ctaEnabled,
    ctaLabel: s.ctaLabel,
    ctaType: s.ctaType,
    ctaHref: s.ctaHref,
    ctaTarget: s.ctaTarget,
    i18n: (s.i18n ?? null) as I18nBag | null,
  }));

  return (
    <MediaOptionsProvider options={mediaOptions}>
      <div className="flex flex-col gap-6">
        <div>
          <p className="eyebrow mb-2">İçerik</p>
          <h1 className="text-3xl">Ana Sayfa</h1>
          <p className="mt-2 max-w-xl text-sm text-text-soft">
            Hero, menü bölümü, içerik bölümleri ve marka değerleri. Arka
            planlar için “Arkaplanlar” ekranı.{" "}
            <Link
              href="/admin/preview?to=/"
              target="_blank"
              className="underline underline-offset-2 hover:text-text"
            >
              Taslakları önizle ↗
            </Link>
            {" · "}
            <Link
              href="/"
              target="_blank"
              className="underline underline-offset-2 hover:text-text"
            >
              Yayındaki site
            </Link>
          </p>
        </div>

        <AdminForm title="Hero" action={updateHero} storageKey="hero">
          <TranslatableField
            label="Başlık"
            name="title"
            defaultValue={hero.title}
            i18n={heroI18n}
            required
          />
          <TranslatableField
            label="Alt metin"
            name="subtitle"
            defaultValue={hero.subtitle}
            i18n={heroI18n}
            hint="Kısa tutun — tek satır."
          />
          <ToggleField
            label="“Aşağı kaydır” göstergesini göster"
            name="showScrollHint"
            defaultChecked={hero.showScrollHint}
          />
          <MediaField
            name="posterId"
            label="Poster görseli"
            kind="IMAGE"
            defaultId={hero.posterId}
            hint="Video yüklenene kadar / yüklenemezse gösterilir."
          />
          <MediaField
            name="desktopVideoId"
            label="Masaüstü video"
            kind="VIDEO"
            defaultId={hero.desktopVideoId}
          />
          <MediaField
            name="mobileVideoId"
            label="Mobil video"
            kind="VIDEO"
            defaultId={hero.mobileVideoId}
            hint="Boş bırakılırsa mobilde masaüstü videosu kullanılır."
          />
        </AdminForm>

        <AdminForm
          title="Ana Sayfa Girişi"
          action={updateHomeIntro}
          storageKey="home-intro"
          description="Hero'nun altındaki giriş bloğu (başlık ve açıklama). Arka planı “Arkaplanlar → İçerik bölümleri” alanından gelir."
        >
          <ToggleField
            label="Giriş bloğunu göster"
            name="introEnabled"
            defaultChecked={hero.introEnabled}
          />
          <TranslatableField
            label="Üst etiket"
            name="introEyebrow"
            defaultValue={hero.introEyebrow}
            i18n={heroI18n}
          />
          <TranslatableField
            label="Başlık"
            name="introTitle"
            defaultValue={hero.introTitle}
            i18n={heroI18n}
            required
          />
          <TranslatableTextArea
            label="Açıklama"
            name="introBody"
            defaultValue={hero.introBody}
            i18n={heroI18n}
            rows={3}
            maxLength={600}
            hint="Boş bırakılırsa yalnızca başlık görünür."
          />
        </AdminForm>

        <AdminForm
          title="Rezervasyon Bölümü"
          action={updateHomeReserve}
          storageKey="home-reserve"
          description="Ana sayfadaki “Masanızı Ayırın” şeridi. Buton rezervasyon sayfasına gider. Arka planı “Arkaplanlar → Rezervasyon bölümü” alanından gelir."
        >
          <ToggleField
            label="Rezervasyon şeridini göster"
            name="reserveEnabled"
            defaultChecked={hero.reserveEnabled}
          />
          <TranslatableField
            label="Başlık"
            name="reserveTitle"
            defaultValue={hero.reserveTitle}
            i18n={heroI18n}
            required
          />
          <TranslatableTextArea
            label="Açıklama"
            name="reserveBody"
            defaultValue={hero.reserveBody}
            i18n={heroI18n}
            rows={2}
            maxLength={400}
          />
          <TranslatableField
            label="Buton metni"
            name="reserveCtaLabel"
            defaultValue={hero.reserveCtaLabel}
            i18n={heroI18n}
            required
          />
        </AdminForm>

        <AdminForm
          title="Menü Bölümü"
          action={updateMenuPreview}
          storageKey="home-menu"
          description="Ana sayfadaki “Sofradan / Sıcak sunumlar” alanı. Buton QR menüye gider."
        >
          <TranslatableField
            label="Üst etiket"
            name="menuEyebrow"
            defaultValue={hero.menuEyebrow}
            i18n={heroI18n}
          />
          <TranslatableField
            label="Başlık"
            name="menuTitle"
            defaultValue={hero.menuTitle}
            i18n={heroI18n}
            required
          />
          <TranslatableTextArea
            label="Açıklama"
            name="menuBody"
            defaultValue={hero.menuBody}
            i18n={heroI18n}
            rows={2}
            maxLength={400}
          />
          <TranslatableField
            label="Buton metni"
            name="menuCtaLabel"
            defaultValue={hero.menuCtaLabel}
            i18n={heroI18n}
            required
          />
        </AdminForm>

        <SectionManager
          key={sectionRows.map((s) => s.id).join(",")}
          sections={sectionRows}
        />

        <ValueManager
          key={values.map((v) => v.id).join(",")}
          values={values.map((v) => ({
            id: v.id,
            title: v.title,
            description: v.description,
            isActive: v.isActive,
            i18n: (v.i18n ?? null) as I18nBag | null,
          }))}
        />
      </div>
    </MediaOptionsProvider>
  );
}
