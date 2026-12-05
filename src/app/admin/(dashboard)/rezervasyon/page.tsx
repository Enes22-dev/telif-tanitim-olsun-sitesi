import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { AdminForm } from "@/components/admin/form/AdminForm";
import { TextField, TextArea, ToggleField } from "@/components/admin/form/fields";
import {
  TranslatableField,
  TranslatableTextArea,
} from "@/components/admin/form/TranslatableField";
import {
  MediaField,
  MediaOptionsProvider,
} from "@/components/admin/form/MediaField";
import { getMediaOptions } from "@/lib/media/options";
import { RICH_TEXT_HINT } from "@/lib/admin/rich-text";
import type { I18nBag } from "@/lib/i18n";
import { PhoneManager } from "./PhoneManager";
import { HoursEditor } from "./HoursEditor";
import {
  updateReservationCopy,
  updateReservationLocation,
} from "./actions";

export default async function AdminReservation() {
  await requireUser();

  const [reservation, settings, mediaOptions] = await Promise.all([
    prisma.reservationSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    }),
    prisma.siteSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
      include: {
        phones: { orderBy: { order: "asc" } },
        hours: { orderBy: { order: "asc" } },
      },
    }),
    getMediaOptions(),
  ]);

  return (
    <MediaOptionsProvider options={mediaOptions}>
    <div className="flex flex-col gap-8">
      <div>
        <p className="eyebrow mb-2">İçerik</p>
        <h1 className="text-3xl">Rezervasyon</h1>
        <p className="mt-2 max-w-xl text-sm text-text-soft">
          Bu ekrandaki telefon, adres, harita ve saat bilgileri sitenin
          tamamında (header, ana sayfa, rezervasyon sayfası) tek kaynaktan
          kullanılır.
        </p>
      </div>

      <AdminForm
        title="Sayfa Metni"
        action={updateReservationCopy}
        description="Rezervasyon sayfasının başlığı ve açıklaması."
      >
        <TranslatableField
          label="Başlık"
          name="title"
          defaultValue={reservation.title}
          i18n={(reservation.i18n ?? null) as I18nBag | null}
          required
        />
        <TranslatableTextArea
          label="Açıklama"
          name="descriptionHtml"
          defaultValue={reservation.descriptionHtml}
          i18n={(reservation.i18n ?? null) as I18nBag | null}
          rows={4}
          hint={RICH_TEXT_HINT}
        />
        <ToggleField
          label="Mobilde sabit “Hemen Ara” butonu göster"
          name="showMobileStickyCta"
          defaultChecked={reservation.showMobileStickyCta}
        />
        <MediaField
          name="backgroundId"
          label="Arka plan görseli"
          kind="IMAGE"
          defaultId={reservation.backgroundId}
          hint="İsteğe bağlı. Sayfanın üst bölümünde kullanılır."
        />
      </AdminForm>

      <AdminForm
        title="Adres ve Harita"
        action={updateReservationLocation}
        description="Adres yeterli — harita ve yol tarifi adresten otomatik oluşur. İsterseniz Google Haritalar bağlantısını da girebilirsiniz."
      >
        <TextField
          label="Adres"
          name="addressLine"
          defaultValue={settings.addressLine}
          hint="Harita ve “Yol Tarifi Al” bu adresten üretilir."
          required
        />
        <TextField
          label="Yol Tarifi bağlantısı (isteğe bağlı)"
          name="directionsUrl"
          defaultValue={settings.directionsUrl}
          placeholder="maps.app.goo.gl/…"
          hint="Boş bırakılırsa adresten oluşturulur. https:// otomatik eklenir."
        />
        <TextArea
          label="Gömülü harita kodu (isteğe bağlı)"
          name="mapEmbedUrl"
          rows={3}
          defaultValue={settings.mapEmbedUrl}
          hint="Google Haritalar → Paylaş → “Harita yerleştir” → tüm <iframe …> kodunu ya da bağlantısını yapıştırın. Boşsa adres kullanılır."
        />
      </AdminForm>

      <PhoneManager
        key={settings.phones.map((p) => p.id).join(",")}
        phones={settings.phones.map((p) => ({
          id: p.id,
          displayNumber: p.displayNumber,
          internationalNumber: p.internationalNumber,
          label: p.label,
          isActive: p.isActive,
        }))}
      />

      <HoursEditor
        hours={settings.hours.map((h) => ({
          id: h.id,
          label: h.label,
          opensAt: h.opensAt,
          closesAt: h.closesAt,
          isClosed: h.isClosed,
        }))}
      />
    </div>
    </MediaOptionsProvider>
  );
}
