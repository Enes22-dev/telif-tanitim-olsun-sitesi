-- DropForeignKey
ALTER TABLE "hero" DROP CONSTRAINT "hero_sectionsBgId_fkey";

-- DropIndex
DROP INDEX "hero_sectionsBgId_key";

-- AlterTable
ALTER TABLE "hero" DROP COLUMN "sectionsBgId",
ADD COLUMN     "menuBody" TEXT NOT NULL DEFAULT 'Menümüz ayrı bir QR sistemde güncel tutuluyor.',
ADD COLUMN     "menuCtaLabel" TEXT NOT NULL DEFAULT 'Menüyü İncele',
ADD COLUMN     "menuEyebrow" TEXT NOT NULL DEFAULT 'Sofradan',
ADD COLUMN     "menuTitle" TEXT NOT NULL DEFAULT 'Sıcak sunumlar, dengeli tatlar.';

-- CreateTable
CREATE TABLE "backgrounds" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "homeContentId" TEXT,
    "homeValuesId" TEXT,
    "homeMenuId" TEXT,
    "aboutId" TEXT,
    "legalId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "backgrounds_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_homeContentId_key" ON "backgrounds"("homeContentId");

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_homeValuesId_key" ON "backgrounds"("homeValuesId");

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_homeMenuId_key" ON "backgrounds"("homeMenuId");

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_aboutId_key" ON "backgrounds"("aboutId");

-- CreateIndex
CREATE UNIQUE INDEX "backgrounds_legalId_key" ON "backgrounds"("legalId");

-- AddForeignKey
ALTER TABLE "backgrounds" ADD CONSTRAINT "backgrounds_homeContentId_fkey" FOREIGN KEY ("homeContentId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "backgrounds" ADD CONSTRAINT "backgrounds_homeValuesId_fkey" FOREIGN KEY ("homeValuesId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "backgrounds" ADD CONSTRAINT "backgrounds_homeMenuId_fkey" FOREIGN KEY ("homeMenuId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "backgrounds" ADD CONSTRAINT "backgrounds_aboutId_fkey" FOREIGN KEY ("aboutId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "backgrounds" ADD CONSTRAINT "backgrounds_legalId_fkey" FOREIGN KEY ("legalId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

