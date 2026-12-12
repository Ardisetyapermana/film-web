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
  const jumlahRating = daftarFilm.reduce(
    (sum, film) => sum + Number(film.rating || 0),
    0,
  );
  const rataRating = Number((jumlahRating / total).toFixed(1));
  const filmTerbaik = daftarFilm.reduce((terbaik, film) =>
    Number(film.rating) > Number(terbaik.rating) ? film : terbaik,
  );

  return { total, rataRating, filmTerbaik };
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

  const ratingKosong =
    data.rating === '' || data.rating === null || data.rating === undefined;
  const ratingNum = Number(data.rating);
  if (
    ratingKosong ||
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
 * Menyaring daftar film berdasarkan kata kunci (judul/sutradara) dan genre.
 *
 * Kontrak fungsi:
 * - Seharusnya: mengembalikan array baru berisi film yang judul atau sutradaranya
 *   mengandung kataKunci (case-insensitive, trim spasi) dan sesuai genreDipilih.
 *   Jika kataKunci kosong dan genreDipilih 'Semua', mengembalikan semua film.
 * - Tidak seharusnya: membedakan huruf besar/kecil, mengubah (mutate) array asli,
 *   atau melempar error jika daftarFilm bukan array atau kataKunci null/undefined.
 */
export function filterFilm(daftarFilm, kataKunci = '', genreDipilih = 'Semua') {
  if (!Array.isArray(daftarFilm)) {
    return [];
  }

  const query =
    typeof kataKunci === 'string' ? kataKunci.trim().toLowerCase() : '';
  const genre =
    typeof genreDipilih === 'string'
      ? genreDipilih.trim().toLowerCase()
      : 'semua';

  return daftarFilm.filter((film) => {
    const cocokQuery =
      !query ||
      film.judul.toLowerCase().includes(query) ||
      film.sutradara.toLowerCase().includes(query);

    const cocokGenre =
      !genre || genre === 'semua' || film.genre.toLowerCase() === genre;

    return cocokQuery && cocokGenre;
  });
}
