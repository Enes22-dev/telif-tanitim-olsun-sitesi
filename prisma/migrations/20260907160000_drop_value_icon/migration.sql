-- DropForeignKey
ALTER TABLE "homepage_values" DROP CONSTRAINT "homepage_values_iconId_fkey";

-- AlterTable
ALTER TABLE "homepage_values" DROP COLUMN "iconId";

