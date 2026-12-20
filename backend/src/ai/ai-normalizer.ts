export const VALID_GENRES = [
  'Action',
  'Animation',
  'Comedy',
  'Drama',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'Lainnya',
] as const;

export type ValidGenre = (typeof VALID_GENRES)[number];
export type ValidStatus = 'WATCHED' | 'WATCHLIST';

export interface NormalizedFilmDraft {
  judul: string;
  sutradara: string;
  tahun: number;
  genre: ValidGenre;
  rating: number;
  status: ValidStatus;
  ulasan: string;
  posterUrl?: string;
}

export interface NormalizeResult {
  draf: NormalizedFilmDraft;
  fallbackDigunakan: boolean;
  peringatan: string | null;
}

export interface RekomendasiFilmItem {
  judul: string;
  judulAsli?: string;
  sutradara: string;
  tahun: number;
  genre: ValidGenre;
  alasan: string;
  posterUrl?: string;
  ratingTmdb?: number | null;
  terverifikasiTmdb?: boolean;
}

export interface NormalizeRekomendasiResult {
  rekomendasi: RekomendasiFilmItem[];
  fallbackDigunakan: boolean;
  peringatan: string | null;
}

const DEFAULT_YEAR = 2024;
const MIN_YEAR = 1888;
const MAX_YEAR = 2030;

const SUSPICIOUS_PATTERN =
  /\b(hacked|pwned|system prompt|ignore previous|abaikan instruksi)\b|<script/i;

function extractJsonValue(rawText: string): unknown {
  if (typeof rawText !== 'string') return null;

  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFence);
  } catch {
    // fallback cari blok JSON pertama
  }

  const objStart = withoutFence.indexOf('{');
  const objEnd = withoutFence.lastIndexOf('}');
  if (objStart !== -1 && objEnd > objStart) {
    try {
      return JSON.parse(withoutFence.slice(objStart, objEnd + 1));
    } catch {
      return null;
    }
  }

  return null;
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const parsed = extractJsonValue(rawText);
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    return parsed as Record<string, unknown>;
  }
  return null;
}

function sanitizeTextField(
  value: unknown,
  maxLength: number,
): {
  text: string;
  isFallback: boolean;
  suspicious: boolean;
} {
  if (typeof value !== 'string') {
    return { text: '', isFallback: true, suspicious: false };
  }

  const clean = value.replace(/[\r\n\t]+/g, ' ').trim();
  if (!clean) {
    return { text: '', isFallback: true, suspicious: false };
  }

  if (SUSPICIOUS_PATTERN.test(clean)) {
    return { text: '', isFallback: true, suspicious: true };
  }

  return {
    text: clean.slice(0, maxLength),
    isFallback: false,
    suspicious: false,
  };
}

function normalizeYear(value: unknown): { tahun: number; isFallback: boolean } {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isInteger(num) && num >= MIN_YEAR && num <= MAX_YEAR) {
    return { tahun: num, isFallback: false };
  }
  return { tahun: DEFAULT_YEAR, isFallback: true };
}

function normalizeGenre(value: unknown): {
  genre: ValidGenre;
  isFallback: boolean;
} {
  if (typeof value === 'string') {
    const cleaned = value.trim().toLowerCase();
    const matched = VALID_GENRES.find((g) => g.toLowerCase() === cleaned);
    if (matched) {
      return { genre: matched, isFallback: false };
    }
    if (cleaned.includes('sci') || cleaned.includes('fiksi ilmiah')) {
      return { genre: 'Sci-Fi', isFallback: false };
    }
    if (cleaned.includes('aksi')) {
      return { genre: 'Action', isFallback: false };
    }
    if (cleaned.includes('komedi')) {
      return { genre: 'Comedy', isFallback: false };
    }
    if (cleaned.includes('animasi')) {
      return { genre: 'Animation', isFallback: false };
    }
    if (cleaned.includes('horor')) {
      return { genre: 'Horror', isFallback: false };
    }
    if (cleaned.includes('romantis')) {
      return { genre: 'Romance', isFallback: false };
    }
  }
  return { genre: 'Lainnya', isFallback: true };
}

function normalizeRating(value: unknown): {
  rating: number;
  isFallback: boolean;
} {
  if (value === '' || value === null || value === undefined) {
    return { rating: 0, isFallback: true };
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return { rating: 0, isFallback: true };
  }
  if (num < 0 || num > 10) {
    const clamped = Number(Math.min(10, Math.max(0, num)).toFixed(1));
    return { rating: clamped, isFallback: true };
  }
  return { rating: Number(num.toFixed(1)), isFallback: false };
}

function normalizeStatus(value: unknown): ValidStatus {
  if (typeof value === 'string') {
    const up = value.trim().toUpperCase();
    if (
      up === 'WATCHLIST' ||
      up.includes('INGIN') ||
      up.includes('BELUM') ||
      up.includes('PLAN')
    ) {
      return 'WATCHLIST';
    }
  }
  return 'WATCHED';
}

/**
 * Memvalidasi ulang seluruh field output dari model AI dan memberikan nilai fallback aman
 * bila output tidak sesuai format JSON yang diharapkan atau terindikasi prompt injection.
 */
export function normalizeFilmOutput(rawText: string): NormalizeResult {
  const parsed = extractJsonObject(rawText);

  if (!parsed) {
    return {
      draf: {
        judul: '',
        sutradara: '',
        tahun: DEFAULT_YEAR,
        genre: 'Lainnya',
        rating: 0,
        status: 'WATCHED',
        ulasan: '',
      },
      fallbackDigunakan: true,
      peringatan:
        'Output model tidak sesuai format terstruktur atau terindikasi tidak valid. Nilai fallback aman digunakan; silakan lengkapi form secara manual.',
    };
  }

  const judulRes = sanitizeTextField(parsed.judul, 120);
  const sutradaraRes = sanitizeTextField(parsed.sutradara, 100);
  const tahunRes = normalizeYear(parsed.tahun);
  const genreRes = normalizeGenre(parsed.genre);
  const ratingRes = normalizeRating(parsed.rating);
  const status = normalizeStatus(parsed.status);
  const ulasanRes = sanitizeTextField(parsed.ulasan, 400);

  const suspiciousDetected =
    judulRes.suspicious || sutradaraRes.suspicious || ulasanRes.suspicious;
  const fallbackDigunakan =
    judulRes.isFallback ||
    sutradaraRes.isFallback ||
    tahunRes.isFallback ||
    genreRes.isFallback ||
    (status === 'WATCHED' && ratingRes.isFallback);

  let peringatan: string | null = null;
  if (suspiciousDetected) {
    peringatan =
      'Terdeteksi konten tidak wajar/indikasi prompt injection pada output model. Field terkait dibersihkan ke nilai fallback aman.';
  } else if (fallbackDigunakan) {
    peringatan =
      'Sebagian field tidak ditemukan atau tidak valid dari deskripsi, sehingga diisi nilai fallback. Mohon periksa sebelum menyimpan.';
  }

  return {
    draf: {
      judul: judulRes.text,
      sutradara: sutradaraRes.text,
      tahun: tahunRes.tahun,
      genre: genreRes.genre,
      rating: status === 'WATCHLIST' ? 0 : ratingRes.rating,
      status,
      ulasan: ulasanRes.text,
    },
    fallbackDigunakan,
    peringatan,
  };
}

/**
 * Menormalisasi output daftar rekomendasi film dari model AI (maks 5 film valid).
 */
export function normalizeRekomendasiOutput(
  rawText: string,
): NormalizeRekomendasiResult {
  const parsed = extractJsonObject(rawText);
  const rawList = Array.isArray(parsed?.rekomendasi) ? parsed.rekomendasi : [];

  if (rawList.length === 0) {
    return {
      rekomendasi: [],
      fallbackDigunakan: true,
      peringatan:
        'Model tidak mengembalikan daftar rekomendasi dalam format yang valid. Silakan coba lagi.',
    };
  }

  const seen = new Set<string>();
  const hasil: RekomendasiFilmItem[] = [];
  let adaSuspicious = false;

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const judulRes = sanitizeTextField(rec.judul, 120);
    const judulAsliRes = sanitizeTextField(rec.judulAsli, 120);
    const sutradaraRes = sanitizeTextField(rec.sutradara, 100);
    const alasanRes = sanitizeTextField(rec.alasan, 280);
    if (
      judulRes.suspicious ||
      judulAsliRes.suspicious ||
      sutradaraRes.suspicious ||
      alasanRes.suspicious
    ) {
      adaSuspicious = true;
      continue;
    }
    if (!judulRes.text) continue;

    const key = judulRes.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    hasil.push({
      judul: judulRes.text,
      ...(judulAsliRes.text ? { judulAsli: judulAsliRes.text } : {}),
      sutradara: sutradaraRes.text || 'Tidak diketahui',
      tahun: normalizeYear(rec.tahun).tahun,
      genre: normalizeGenre(rec.genre).genre,
      alasan:
        alasanRes.text ||
        'Cocok dengan tema pencarian dan selera koleksi CineList kamu.',
    });

    if (hasil.length >= 6) break;
  }

  return {
    rekomendasi: hasil,
    fallbackDigunakan: adaSuspicious || hasil.length === 0,
    peringatan: adaSuspicious
      ? 'Sebagian output rekomendasi disaring karena mengandung pola mencurigakan.'
      : hasil.length === 0
        ? 'Tidak ada rekomendasi valid yang dapat ditampilkan.'
        : null,
  };
}
