import { requireRole } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { AdminForm } from "@/components/admin/form/AdminForm";
import { TextField } from "@/components/admin/form/fields";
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
import { updateSiteIdentity } from "./actions";

export default async function AdminSettings() {
  await requireRole("ADMIN");

  const [settings, mediaOptions] = await Promise.all([
    prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
      include: { socials: true },
    }),
    getMediaOptions(),
  ]);

  const instagram =
    settings.socials.find((s) => s.platform.toLowerCase() === "instagram")?.url ??
    "";

  return (
    <MediaOptionsProvider options={mediaOptions}>
      <div className="flex flex-col gap-6">
        <div>
          <p className="eyebrow mb-2">Sistem</p>
          <h1 className="text-3xl">Genel Ayarlar</h1>
          <p className="mt-2 max-w-xl text-sm text-text-soft">
            Site kimliği, SEO varsayılanları, harici menü adresi ve Instagram.
            İletişim bilgileri Rezervasyon ekranından yönetilir.
          </p>
        </div>

        <AdminForm
          title="Site Kimliği ve SEO"
          action={updateSiteIdentity}
          storageKey="site-identity"
        >
          <TranslatableField
            label="Site adı"
            name="siteName"
            defaultValue={settings.siteName}
            i18n={(settings.i18n ?? null) as I18nBag | null}
            required
          />
          <TranslatableField
            label="SEO başlığı"
            name="seoTitle"
            defaultValue={settings.seoTitle}
            i18n={(settings.i18n ?? null) as I18nBag | null}
            hint="Ana sayfa başlığı ve paylaşım başlığı için temel."
            required
          />
          <TranslatableTextArea
            label="SEO açıklaması"
            name="seoDescription"
            defaultValue={settings.seoDescription}
            i18n={(settings.i18n ?? null) as I18nBag | null}
            rows={3}
            maxLength={320}
            hint="Arama sonuçlarında görünen kısa açıklama (~160 karakter önerilir)."
          />
          <TextField
            label="Harici menü adresi"
            name="externalMenuUrl"
            defaultValue={settings.externalMenuUrl}
            hint="Tüm “Menü” bağlantıları buraya gider."
            required
          />
          <TextField
            label="Instagram adresi"
            name="instagramUrl"
            defaultValue={instagram}
            placeholder="instagram.com/telif-tanitim"
            hint="Boş bırakılırsa footer'daki Instagram simgesi gizlenir."
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <MediaField
              name="logoMediaId"
              label="Logo"
              kind="IMAGE"
              defaultId={settings.logoMediaId}
            />
            <MediaField
              name="faviconMediaId"
              label="Favicon"
              kind="IMAGE"
              defaultId={settings.faviconMediaId}
            />
            <MediaField
              name="ogImageId"
              label="Paylaşım görseli (OG)"
              kind="IMAGE"
              defaultId={settings.ogImageId}
            />
          </div>
        </AdminForm>
      </div>
    </MediaOptionsProvider>
  );
}
