import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { AdminForm } from "@/components/admin/form/AdminForm";
import {
  MediaField,
  MediaOptionsProvider,
} from "@/components/admin/form/MediaField";
import { getMediaOptions } from "@/lib/media/options";
import { updateBackgrounds } from "./actions";

export default async function AdminBackgrounds() {
  await requireUser();

  const [bg, mediaOptions] = await Promise.all([
    prisma.backgrounds.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    }),
    getMediaOptions(),
  ]);

  return (
    <MediaOptionsProvider options={mediaOptions}>
      <div className="flex flex-col gap-6">
        <div>
          <p className="eyebrow mb-2">Tasarım</p>
          <h1 className="text-3xl">Arka Planlar</h1>
          <p className="mt-2 max-w-xl text-sm text-text-soft">
            Sayfa bölümlerinin arkasına görsel koyun. Görsel, okunabilirlik için
            koyu bir katmanla yumuşatılır. Medyaya yüklenen ya da bağlantıyla
            eklenen bir görseli seçebilirsiniz.
          </p>
        </div>

        <AdminForm
          title="Bölüm Arka Planları"
          action={updateBackgrounds}
          storageKey="backgrounds"
        >
          <MediaField
            name="homeContentId"
            label="Ana sayfa · içerik bölümleri"
            kind="IMAGE"
            defaultId={bg.homeContentId}
          />
          <MediaField
            name="homeMenuId"
            label="Ana sayfa · menü/sofradan bölümü"
            kind="IMAGE"
            defaultId={bg.homeMenuId}
          />
          <MediaField
            name="homeValuesId"
            label="Ana sayfa · marka değerleri bölümü"
            kind="IMAGE"
            defaultId={bg.homeValuesId}
          />
          <MediaField
            name="homeReserveId"
            label="Ana sayfa · rezervasyon bölümü (“Masanızı Ayırın”)"
            kind="IMAGE"
            defaultId={bg.homeReserveId}
          />
          <MediaField
            name="aboutId"
            label="Hakkımızda sayfası"
            kind="IMAGE"
            defaultId={bg.aboutId}
          />
          <MediaField
            name="legalId"
            label="Yasal metin sayfaları (ortak)"
            kind="IMAGE"
            defaultId={bg.legalId}
            hint="KVKK, KGKK, Aydınlatma, Gizlilik ve Çerez sayfalarının tümü bu arka planı kullanır."
          />
        </AdminForm>
      </div>
    </MediaOptionsProvider>
  );
}
