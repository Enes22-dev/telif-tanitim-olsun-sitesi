-- AlterTable
ALTER TABLE "backgrounds" ADD COLUMN     "homeReserveId" TEXT;

-- AlterTable
ALTER TABLE "hero" ADD COLUMN     "reserveBody" TEXT NOT NULL DEFAULT 'Bu akşam için yerinizi ayırtın.',
ADD COLUMN     "reserveCtaLabel" TEXT NOT NULL DEFAULT 'Rezervasyon Yap',
ADD COLUMN     "reserveEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "reserveTitle" TEXT NOT NULL DEFAULT 'Masanızı Ayırın';

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_homeReserveId_key" ON "backgrounds"("homeReserveId");

-- AddForeignKey
ALTER TABLE "backgrounds" ADD CONSTRAINT "backgrounds_homeReserveId_fkey" FOREIGN KEY ("homeReserveId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

