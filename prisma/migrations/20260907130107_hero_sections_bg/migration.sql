-- AlterTable
ALTER TABLE "hero" ADD COLUMN     "sectionsBgId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "hero_sectionsBgId_key" ON "hero"("sectionsBgId");

-- AddForeignKey
ALTER TABLE "hero" ADD CONSTRAINT "hero_sectionsBgId_fkey" FOREIGN KEY ("sectionsBgId") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

