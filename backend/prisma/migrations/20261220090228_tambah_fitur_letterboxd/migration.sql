-- AlterTable
ALTER TABLE "Film" ADD COLUMN     "favorit" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "posterUrl" TEXT,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'WATCHED',
ADD COLUMN     "tanggalTonton" TIMESTAMP(3),
ADD COLUMN     "ulasan" TEXT,
ALTER COLUMN "rating" SET DEFAULT 0;
