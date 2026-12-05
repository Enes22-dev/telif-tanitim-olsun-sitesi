import "server-only";
import { prisma } from "@/lib/prisma";

/** Where a media asset is currently referenced. Empty ⇒ safe to delete. */
export async function findMediaUsage(mediaId: string): Promise<string[]> {
  const [hero, sections, aboutSections, settings, reservation, backgrounds] =
    await Promise.all([
      prisma.hero.findFirst({
        where: {
          OR: [
            { desktopVideoId: mediaId },
            { mobileVideoId: mediaId },
            { posterId: mediaId },
          ],
        },
        select: { id: true },
      }),
      prisma.homepageSection.findMany({
        where: {
          OR: [
            { imageId: mediaId },
            { mobileImageId: mediaId },
            { videoId: mediaId },
          ],
        },
        select: { title: true },
      }),
      prisma.aboutSection.findMany({
        where: { OR: [{ imageId: mediaId }, { mobileImageId: mediaId }] },
        select: { title: true },
      }),
      prisma.siteSettings.findFirst({
        where: {
          OR: [
            { logoMediaId: mediaId },
            { faviconMediaId: mediaId },
            { ogImageId: mediaId },
          ],
        },
        select: { id: true },
      }),
      prisma.reservationSettings.findFirst({
        where: { backgroundId: mediaId },
        select: { id: true },
      }),
      prisma.backgrounds.findFirst({
        where: {
          OR: [
            { homeContentId: mediaId },
            { homeValuesId: mediaId },
            { homeMenuId: mediaId },
            { homeReserveId: mediaId },
            { aboutId: mediaId },
            { legalId: mediaId },
          ],
        },
        select: {
          homeContentId: true,
          homeValuesId: true,
          homeMenuId: true,
          homeReserveId: true,
          aboutId: true,
          legalId: true,
        },
      }),
    ]);

  const uses: string[] = [];
  if (hero) uses.push("Ana sayfa hero");
  for (const s of sections) uses.push(`Ana sayfa bölümü: ${s.title || "(başlıksız)"}`);
  for (const s of aboutSections)
    uses.push(`Hakkımızda bölümü: ${s.title || "(başlıksız)"}`);
  if (settings) uses.push("Genel ayarlar (logo/favicon/OG)");
  if (reservation) uses.push("Rezervasyon arka planı");
  if (backgrounds) {
    const bgLabels: Record<string, string> = {
      homeContentId: "Arka planlar: ana sayfa içerik bölümleri",
      homeValuesId: "Arka planlar: marka değerleri",
      homeMenuId: "Arka planlar: menü bölümü",
      homeReserveId: "Arka planlar: rezervasyon bölümü",
      aboutId: "Arka planlar: hakkımızda sayfası",
      legalId: "Arka planlar: yasal sayfalar",
    };
    for (const [key, label] of Object.entries(bgLabels)) {
      if ((backgrounds as Record<string, string | null>)[key] === mediaId)
        uses.push(label);
    }
  }
  return uses;
}
