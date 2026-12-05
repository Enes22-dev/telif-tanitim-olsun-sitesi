-- AlterTable
ALTER TABLE "hero" ADD COLUMN     "introBody" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "introEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "introEyebrow" TEXT NOT NULL DEFAULT 'Bir akşamdan fazlası',
ADD COLUMN     "introTitle" TEXT NOT NULL DEFAULT '(Telif)-Tanıtım-Olsun-Sitesi, Kuruçeşme''de sıcak ışığın ve uzun sohbetlerin mekânı.';

