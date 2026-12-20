/** @format */

/**
 * Menghitung statistik ringkas dari daftar film.
 *
 * Kontrak fungsi:
 * - Seharusnya: mengembalikan { total, rataRating, filmTerbaik } dengan rataRating
 *   dibulatkan 1 desimal dan filmTerbaik berisi film dengan rating tertinggi.
 *   Untuk daftar kosong, mengembalikan { total: 0, rataRating: 0, filmTerbaik: null }.
 * - Tidak seharusnya: mengubah (mutate) array asli, menghasilkan NaN pada daftar kosong,
 *   atau melempar error ketika input bukan array.
 */
export function hitungStatistikFilm(daftarFilm) {
  if (!Array.isArray(daftarFilm) || daftarFilm.length === 0) {
    return { total: 0, rataRating: 0, filmTerbaik: null };
  }

  const total = daftarFilm.length;
  const filmBerating = daftarFilm.filter(
    (f) => f.status !== 'WATCHLIST' && Number(f.rating) > 0,
  );
  const basisRating = filmBerating.length > 0 ? filmBerating : daftarFilm;

  const jumlahRating = basisRating.reduce(
    (sum, film) => sum + Number(film.rating || 0),
    0,
  );
  const rataRating = Number((jumlahRating / basisRating.length).toFixed(1));
  const filmTerbaik = basisRating.reduce((terbaik, film) =>
    Number(film.rating) > Number(terbaik.rating) ? film : terbaik,
  );

  return { total, rataRating, filmTerbaik };
}

/**
 * Menghitung ringkasan tambahan bergaya Letterboxd (ditonton, watchlist, favorit).
 */
export function hitungRingkasanKoleksi(daftarFilm) {
  if (!Array.isArray(daftarFilm)) {
    return { totalDitonton: 0, totalWatchlist: 0, totalFavorit: 0 };
  }
  const totalDitonton = daftarFilm.filter(
    (f) => (f.status || 'WATCHED') === 'WATCHED',
  ).length;
  const totalWatchlist = daftarFilm.filter(
    (f) => f.status === 'WATCHLIST',
  ).length;
  const totalFavorit = daftarFilm.filter((f) => Boolean(f.favorit)).length;
  return { totalDitonton, totalWatchlist, totalFavorit };
}

/**
 * Memvalidasi input data film sebelum ditambahkan ke katalog.
 *
 * Kontrak fungsi:
 * - Seharusnya: mengembalikan { valid: true, errors: {} } jika judul, sutradara,
 *   dan genre tidak kosong (setelah trim), tahun berupa bilangan bulat 1888–2030,
 *   serta rating berupa angka 0–10.
 * - Tidak seharusnya: meloloskan teks kosong/spasi saja, rating < 0 atau > 10,
 *   tahun tidak masuk akal / bukan bilangan bulat, atau error saat input null/undefined.
 */
export function validasiFilm(data) {
  if (!data || typeof data !== 'object') {
    return {
      valid: false,
      errors: { form: 'Data film tidak valid' },
    };
  }

  const errors = {};
  const judul = typeof data.judul === 'string' ? data.judul.trim() : '';
  const sutradara =
    typeof data.sutradara === 'string' ? data.sutradara.trim() : '';
  const genre = typeof data.genre === 'string' ? data.genre.trim() : '';

  if (!judul) {
    errors.judul = 'Judul film wajib diisi';
  }
  if (!sutradara) {
    errors.sutradara = 'Sutradara wajib diisi';
  }
  if (!genre) {
    errors.genre = 'Genre wajib diisi';
  }

  const tahunKosong =
    data.tahun === '' || data.tahun === null || data.tahun === undefined;
  const tahunNum = Number(data.tahun);
  if (
    tahunKosong ||
    !Number.isInteger(tahunNum) ||
    tahunNum < 1888 ||
    tahunNum > 2030
  ) {
    errors.tahun = 'Tahun harus berupa bilangan bulat antara 1888 dan 2030';
  }

  const isWatchlist = data.status === 'WATCHLIST';
  const ratingKosong =
    data.rating === '' || data.rating === null || data.rating === undefined;
  const ratingNum = isWatchlist && ratingKosong ? 0 : Number(data.rating);
  if (
    (!isWatchlist && ratingKosong) ||
    Number.isNaN(ratingNum) ||
    ratingNum < 0 ||
    ratingNum > 10
  ) {
    errors.rating = 'Rating harus berupa angka antara 0 dan 10';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Menyaring daftar film berdasarkan kata kunci (judul/sutradara), genre, dan status opsional.
 *
 * Kontrak fungsi:
 * - Seharusnya: mengembalikan array baru berisi film yang judul atau sutradaranya
 *   mengandung kataKunci (case-insensitive, trim spasi), sesuai genreDipilih, dan sesuai status.
 *   Jika kataKunci kosong dan genreDipilih 'Semua', mengembalikan semua film.
 * - Tidak seharusnya: membedakan huruf besar/kecil, mengubah (mutate) array asli,
 *   atau melempar error jika daftarFilm bukan array atau kataKunci null/undefined.
 */
export function filterFilm(
  daftarFilm,
  kataKunci = '',
  genreDipilih = 'Semua',
  statusDipilih = 'SEMUA',
) {
  if (!Array.isArray(daftarFilm)) {
    return [];
  }

  const query =
    typeof kataKunci === 'string' ? kataKunci.trim().toLowerCase() : '';
  const genre =
    typeof genreDipilih === 'string'
      ? genreDipilih.trim().toLowerCase()
      : 'semua';
  const status =
    typeof statusDipilih === 'string'
      ? statusDipilih.trim().toUpperCase()
      : 'SEMUA';

  return daftarFilm.filter((film) => {
    const cocokQuery =
      !query ||
      film.judul.toLowerCase().includes(query) ||
      film.sutradara.toLowerCase().includes(query);

    const cocokGenre =
      !genre || genre === 'semua' || film.genre.toLowerCase() === genre;

    const filmStatus = (film.status || 'WATCHED').toUpperCase();
    const cocokStatus = !status || status === 'SEMUA' || filmStatus === status;

    return cocokQuery && cocokGenre && cocokStatus;
  });
}

/**
 * Mengurutkan daftar film tanpa memutasi array asli.
 */
export function urutkanFilm(daftarFilm, urutan = 'TERBARU') {
  if (!Array.isArray(daftarFilm)) return [];
  const copy = [...daftarFilm];
  switch (urutan) {
    case 'RATING':
      return copy.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    case 'TAHUN':
      return copy.sort((a, b) => Number(b.tahun || 0) - Number(a.tahun || 0));
    case 'JUDUL':
      return copy.sort((a, b) => a.judul.localeCompare(b.judul));
    default:
      return copy;
  }
}

/**
 * Format bintang skala 5 dari rating 0-10 ala Letterboxd (misal 8.8 -> "★★★★½").
 */
export function formatBintang(rating) {
  const num = Number(rating);
  if (!num || num <= 0) return 'Belum dirating';
  const bintang5 = Math.round((num / 2) * 2) / 2;
  const penuh = Math.floor(bintang5);
  const setengah = bintang5 % 1 >= 0.5 ? '½' : '';
  return '★'.repeat(penuh) + setengah;
}

/**
 * Mengelompokkan daftar entri diary berdasarkan Bulan & Tahun (terbaru dulu)
 * tanpa mengubah array asli.
 */
export function kelompokkanDiaryPerBulan(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return [];

  const sorted = [...entries].sort((a, b) => {
    const ta = a.tanggalTonton ? new Date(a.tanggalTonton).getTime() : 0;
    const tb = b.tanggalTonton ? new Date(b.tanggalTonton).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return Number(b.id || 0) - Number(a.id || 0);
  });

  const groupsMap = new Map();

  for (const entry of sorted) {
    const d = entry.tanggalTonton ? new Date(entry.tanggalTonton) : null;
    const valid = d && !Number.isNaN(d.getTime());
    const key = valid
      ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      : 'tanpa-tanggal';
    const label = valid
      ? d
          .toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
          .toUpperCase()
      : 'TANPA TANGGAL';

    if (!groupsMap.has(key)) {
      groupsMap.set(key, { key, label, items: [] });
    }
    groupsMap.get(key).items.push(entry);
  }

  return Array.from(groupsMap.values());
}
