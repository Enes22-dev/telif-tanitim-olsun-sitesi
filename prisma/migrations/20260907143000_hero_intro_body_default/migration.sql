-- AlterTable
ALTER TABLE "hero" ALTER COLUMN "introBody" SET DEFAULT 'İçerik bölümleri admin panelinden yayınlandığında burada görünecek.';

-- Backfill the existing singleton row that was created with the old empty default.
UPDATE "hero" SET "introBody" = 'İçerik bölümleri admin panelinden yayınlandığında burada görünecek.' WHERE "introBody" = '';

