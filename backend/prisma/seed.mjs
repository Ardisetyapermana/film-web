import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient } from '@prisma/client';

const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const prisma = new PrismaClient();

const SEED_FILMS = [
  {
    judul: 'Inception',
    sutradara: 'Christopher Nolan',
    tahun: 2010,
    genre: 'Sci-Fi',
    rating: 8.8,
    posterUrl:
      'https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg',
    status: 'WATCHED',
    favorit: true,
    tanggalTonton: new Date('2026-11-12'),
    ulasan:
      'Konsep mimpi berlapisnya jenius banget. Skor musik Hans Zimmer bikin tegang sampai akhir.',
  },
  {
    judul: 'Parasite',
    sutradara: 'Bong Joon-ho',
    tahun: 2019,
    genre: 'Thriller',
    rating: 9.0,
    posterUrl:
      'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
    status: 'WATCHED',
    favorit: true,
    tanggalTonton: new Date('2026-11-18'),
    ulasan:
      'Satir sosial paling tajam. Perpindahan nada dari komedi gelap ke thriller benar-benar mulus.',
  },
];

async function main() {
  const existing = await prisma.film.count();
  if (existing > 0) {
    console.log(`Tabel Film sudah berisi ${existing} data, skip seed.`);
    return;
  }

  for (const item of SEED_FILMS) {
    await prisma.film.create({
      data: {
        ...item,
        diaryEntries: {
          create: {
            tanggalTonton: item.tanggalTonton ?? new Date(),
            rating: item.rating,
            ulasan: item.ulasan,
            rewatch: false,
          },
        },
      },
    });
  }
  console.log(
    `Berhasil menambahkan ${SEED_FILMS.length} film seed & entri diary ke PostgreSQL.`,
  );
}

main()
  .catch((err) => {
    console.error('Seed gagal:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
