-- CreateTable
CREATE TABLE "DiaryEntry" (
    "id" SERIAL NOT NULL,
    "filmId" INTEGER NOT NULL,
    "tanggalTonton" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ulasan" TEXT,
    "rewatch" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiaryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DiaryEntry_filmId_idx" ON "DiaryEntry"("filmId");

-- CreateIndex
CREATE INDEX "DiaryEntry_tanggalTonton_idx" ON "DiaryEntry"("tanggalTonton");

-- AddForeignKey
ALTER TABLE "DiaryEntry" ADD CONSTRAINT "DiaryEntry_filmId_fkey" FOREIGN KEY ("filmId") REFERENCES "Film"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Backfill existing watched films into DiaryEntry
INSERT INTO "DiaryEntry" ("filmId", "tanggalTonton", "rating", "ulasan", "rewatch", "createdAt", "updatedAt")
SELECT
    "id",
    COALESCE("tanggalTonton", "createdAt"),
    "rating",
    "ulasan",
    false,
    "createdAt",
    "updatedAt"
FROM "Film"
WHERE "status" = 'WATCHED';
