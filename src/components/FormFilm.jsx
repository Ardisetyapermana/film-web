/** @format */

import { useState } from 'react';
import { validasiFilm } from '../utils/filmUtils';
import { ekstrakFilmDenganAi, loginAkun } from '../services/aiApi';

const inputClass =
  'w-full rounded-md border border-[#2a333d] bg-[#101418] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none';

const GENRE_OPTIONS = [
  'Action',
  'Animation',
  'Comedy',
  'Drama',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'Lainnya',
];

export default function FormFilm({
  onTambah,
  authToken,
  onSetAuthToken,
  jumlahFavorit = 0,
  daftarFilm = [],
}) {
  const [judul, setJudul] = useState('');
  const [sutradara, setSutradara] = useState('');
  const [tahun, setTahun] = useState('');
  const [genre, setGenre] = useState('Drama');
  const [rating, setRating] = useState('');
  const [status, setStatus] = useState('WATCHED');
  const [ulasan, setUlasan] = useState('');
  const [tanggalTonton, setTanggalTonton] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [favorit, setFavorit] = useState(false);
  const [rewatch, setRewatch] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // State autentikasi untuk endpoint AI yang diproteksi Guard
  const [localToken, setLocalToken] = useState('');
  const activeToken = authToken !== undefined ? authToken : localToken;
  const setActiveToken = onSetAuthToken || setLocalToken;

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('cinelist123');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // State fitur AI (Human-in-the-Loop)
  const [teksAi, setTeksAi] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiInfo, setAiInfo] = useState(null);

  const isWatchlist = status === 'WATCHLIST';
  const favoritPenuh = jumlahFavorit >= 4;

  const filmSudahAda =
    judul.trim() && tahun
      ? daftarFilm.find(
          (f) =>
            f.judul.trim().toLowerCase() === judul.trim().toLowerCase() &&
            Number(f.tahun) === Number(tahun),
        )
      : null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await loginAkun(username, password);
      setActiveToken(res.accessToken);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEkstrakAi = async () => {
    setAiError('');
    setAiInfo(null);
    setAiLoading(true);

    try {
      const res = await ekstrakFilmDenganAi(teksAi, activeToken);
      const { draf, fallbackDigunakan, peringatan, provider, model } = res;

      // Human-in-the-loop: HANYA mengisi draf form, TIDAK langsung menyimpan
      setJudul(draf.judul ?? '');
      setSutradara(draf.sutradara ?? '');
      setTahun(draf.tahun !== undefined ? String(draf.tahun) : '');
      setGenre(draf.genre ?? 'Lainnya');
      setStatus(draf.status === 'WATCHLIST' ? 'WATCHLIST' : 'WATCHED');
      setRating(
        draf.status === 'WATCHLIST'
          ? '0'
          : draf.rating !== undefined
            ? String(draf.rating)
            : '',
      );
      setUlasan(draf.ulasan ?? '');
      setErrors({});
      setAiInfo({
        provider,
        model,
        fallbackDigunakan,
        peringatan,
      });
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hasil = validasiFilm({
      judul,
      sutradara,
      tahun,
      genre,
      rating: isWatchlist ? 0 : rating,
      status,
    });
    if (!hasil.valid) {
      setErrors(hasil.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onTambah({
        judul: judul.trim(),
        sutradara: sutradara.trim(),
        tahun: Number(tahun),
        genre: genre.trim(),
        rating: isWatchlist ? 0 : Number(rating),
        status,
        ulasan: ulasan.trim() || null,
        tanggalTonton: isWatchlist ? null : tanggalTonton || null,
        favorit: !isWatchlist && !favoritPenuh && favorit,
        rewatch: !isWatchlist && (rewatch || Boolean(filmSudahAda)),
      });
      setJudul('');
      setSutradara('');
      setTahun('');
      setGenre('Drama');
      setRating('');
      setUlasan('');
      setFavorit(false);
      setRewatch(false);
      setAiInfo(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='space-y-6'>
      {/* Panel Ekstrak dari Catatan (Human-in-the-Loop) */}
      <section className='rounded-lg border border-[#222932] bg-[#151a1f] p-5'>
        <div className='mb-4 flex flex-wrap items-start justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2'>
              <h2 className='font-display text-xl font-medium text-[#f3f1ec]'>
                Ekstrak dari Catatan Bebas
              </h2>
              <span className='rounded border border-[#2a333d] bg-[#1a2027] px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-[#9ca6b2]'>
                Bantuan AI
              </span>
            </div>
            <p className='mt-1 text-xs leading-relaxed text-[#8b95a1]'>
              Tulis kesan atau informasi film dalam kalimat biasa untuk mengisi
              draf kolom di bawah secara otomatis. Data baru tersimpan setelah
              kamu mengonfirmasi form.
            </p>
          </div>
          {activeToken ? (
            <div className='flex items-center gap-2'>
              <span className='rounded-full border border-[#264234] bg-[#15261e] px-2.5 py-0.5 text-[11px] font-medium text-[#7dd3a8]'>
                Sesi Aktif
              </span>
              <button
                type='button'
                onClick={() => setActiveToken('')}
                className='rounded-md border border-[#2e3742] px-2.5 py-1 text-xs text-[#9ca6b2] hover:border-[#c8a26a] hover:text-white'>
                Keluar
              </button>
            </div>
          ) : (
            <span className='rounded-full border border-[#4a3a20] bg-[#211b12] px-2.5 py-0.5 text-[11px] font-medium text-[#e6be74]'>
              Perlu Login (Auth Guard)
            </span>
          )}
        </div>

        {!activeToken && (
          <form
            onSubmit={handleLogin}
            className='mb-4 flex flex-wrap items-end gap-2.5 rounded-md border border-[#222932] bg-[#101418] p-3.5'>
            <div className='min-w-[140px] flex-1'>
              <label className='mb-1 block text-xs text-[#8b95a1]'>
                Username
              </label>
              <input
                type='text'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputClass}
              />
            </div>
            <div className='min-w-[140px] flex-1'>
              <label className='mb-1 block text-xs text-[#8b95a1]'>
                Password
              </label>
              <input
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type='submit'
              disabled={authLoading}
              className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] transition hover:bg-white disabled:opacity-50'>
              {authLoading ? 'Masuk...' : 'Login untuk Fitur AI'}
            </button>
            {authError && (
              <p className='w-full text-xs text-[#e08b8b]'>{authError}</p>
            )}
          </form>
        )}

        <label
          htmlFor='deskripsi-ai'
          className='mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-[#8b95a1]'>
          Catatan Film
        </label>
        <textarea
          id='deskripsi-ai'
          rows={3}
          value={teksAi}
          onChange={(e) => setTeksAi(e.target.value)}
          placeholder='Contoh: Barusan nonton Dune Part Two (2024) sutradara Denis Villeneuve, sinematografi gurunnya megah banget, rating 8.8.'
          className={inputClass}
        />

        <div className='mt-3 flex flex-wrap items-center gap-3'>
          <button
            type='button'
            onClick={handleEkstrakAi}
            disabled={aiLoading || !activeToken}
            className='rounded-md border border-[#3a4450] bg-[#1f262e] px-4 py-2 text-xs font-semibold text-[#f3f1ec] transition hover:border-[#c8a26a] hover:bg-[#252d36] disabled:cursor-not-allowed disabled:opacity-40'>
            {aiLoading ? 'Memproses catatan...' : 'Ekstrak ke Draf Form'}
          </button>
          {!activeToken && (
            <span className='text-xs text-[#7e8894]'>
              Login terlebih dahulu agar permintaan menyertakan Bearer token.
            </span>
          )}
        </div>

        {aiError && (
          <div
            role='alert'
            className='mt-3 rounded-md border border-[#542a2a] bg-[#241414] p-3 text-xs leading-relaxed text-[#f0a8a8]'>
            <strong className='font-semibold'>Gagal memproses AI: </strong>
            {aiError}
          </div>
        )}

        {aiInfo && (
          <div className='mt-3 space-y-2'>
            <div className='rounded-md border border-[#4a3a20] bg-[#211b12] p-3 text-xs leading-relaxed text-[#ebd29d]'>
              <strong className='font-semibold'>
                Draf diisi oleh AI ({aiInfo.provider} · {aiInfo.model}) —
                Human-in-the-Loop:
              </strong>{' '}
              Data <strong>belum tersimpan</strong>. Periksa setiap kolom di
              bawah, sunting bila perlu, lalu tekan{' '}
              <strong>Konfirmasi &amp; Simpan Film</strong>.
            </div>
            {aiInfo.fallbackDigunakan && aiInfo.peringatan && (
              <div className='rounded-md border border-[#523722] bg-[#241911] p-3 text-xs leading-relaxed text-[#ebb991]'>
                <strong className='font-semibold'>
                  Catatan Normalisasi Output:{' '}
                </strong>
                {aiInfo.peringatan}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Form Log Film Utama */}
      <form
        onSubmit={handleSubmit}
        className='grid gap-4 rounded-lg border border-[#222932] bg-[#151a1f] p-5 md:grid-cols-2'>
        {/* Pilihan Status */}
        <div className='flex flex-wrap items-center gap-2 border-b border-[#202730] pb-4 md:col-span-2'>
          <span className='mr-2 text-[11px] font-semibold uppercase tracking-widest text-[#8b95a1]'>
            Status
          </span>
          <button
            type='button'
            onClick={() => setStatus('WATCHED')}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
              !isWatchlist
                ? 'bg-[#ede8dc] font-semibold text-[#111519]'
                : 'border border-[#2a333d] bg-[#101418] text-[#9ca6b2] hover:text-white'
            }`}>
            Sudah Ditonton (Diary)
          </button>
          <button
            type='button'
            onClick={() => {
              setStatus('WATCHLIST');
              setFavorit(false);
            }}
            className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
              isWatchlist
                ? 'bg-[#ede8dc] font-semibold text-[#111519]'
                : 'border border-[#2a333d] bg-[#101418] text-[#9ca6b2] hover:text-white'
            }`}>
            Simpan ke Watchlist
          </button>
        </div>

        <div>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>
            Judul Film
          </label>
          <input
            className={inputClass}
            value={judul}
            onChange={(e) => setJudul(e.target.value)}
            placeholder='Judul film'
          />
          {errors.judul && (
            <p className='mt-1 text-xs text-[#e08b8b]'>{errors.judul}</p>
          )}
        </div>

        <div>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>Sutradara</label>
          <input
            className={inputClass}
            value={sutradara}
            onChange={(e) => setSutradara(e.target.value)}
            placeholder='Nama sutradara'
          />
          {errors.sutradara && (
            <p className='mt-1 text-xs text-[#e08b8b]'>{errors.sutradara}</p>
          )}
        </div>

        <div>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>
            Tahun Rilis
          </label>
          <input
            className={inputClass}
            type='number'
            value={tahun}
            onChange={(e) => setTahun(e.target.value)}
            placeholder='Contoh: 2024'
          />
          {errors.tahun && (
            <p className='mt-1 text-xs text-[#e08b8b]'>{errors.tahun}</p>
          )}
        </div>

        <div>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>Genre</label>
          <select
            className={inputClass}
            value={genre}
            onChange={(e) => setGenre(e.target.value)}>
            {GENRE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          {errors.genre && (
            <p className='mt-1 text-xs text-[#e08b8b]'>{errors.genre}</p>
          )}
        </div>

        <div>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>
            Rating (0–10)
          </label>
          <input
            className={`${inputClass} disabled:opacity-40`}
            type='number'
            step='0.1'
            min='0'
            max='10'
            disabled={isWatchlist}
            value={isWatchlist ? '0' : rating}
            onChange={(e) => setRating(e.target.value)}
            placeholder='Contoh: 8.5'
          />
          {errors.rating && (
            <p className='mt-1 text-xs text-[#e08b8b]'>{errors.rating}</p>
          )}
        </div>

        <div>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>
            Tanggal Tonton
          </label>
          <input
            className={`${inputClass} disabled:opacity-40`}
            type='date'
            disabled={isWatchlist}
            value={tanggalTonton}
            onChange={(e) => setTanggalTonton(e.target.value)}
          />
        </div>

        <div className='md:col-span-2'>
          <label className='mb-1 block text-xs text-[#9ca6b2]'>
            Ulasan Singkat (opsional)
          </label>
          <textarea
            rows={3}
            className={inputClass}
            value={ulasan}
            onChange={(e) => setUlasan(e.target.value)}
            placeholder='Tulis kesanmu setelah menonton film ini...'
          />
        </div>

        {filmSudahAda && !isWatchlist && (
          <div className='flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#273f54] bg-[#162430] px-3.5 py-2.5 text-xs text-[#b5dcf5] md:col-span-2'>
            <span>
              <strong>
                {filmSudahAda.judul} ({filmSudahAda.tahun})
              </strong>{' '}
              sudah ada di katalog. Menyimpan akan menambah{' '}
              <strong>entri baru di Diary (Nonton ulang)</strong> tanpa membuat
              film dobel.
            </span>
            {(!sutradara.trim() || genre !== filmSudahAda.genre) && (
              <button
                type='button'
                onClick={() => {
                  setSutradara(filmSudahAda.sutradara);
                  setGenre(filmSudahAda.genre);
                }}
                className='shrink-0 rounded border border-[#3d6485] bg-[#1c2f40] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#243c52]'>
                Isi info dari katalog
              </button>
            )}
          </div>
        )}

        {filmSudahAda && isWatchlist && (
          <div className='rounded-md border border-[#4a3a20] bg-[#211b12] px-3.5 py-2.5 text-xs text-[#ebd29d] md:col-span-2'>
            <strong>
              {filmSudahAda.judul} ({filmSudahAda.tahun})
            </strong>{' '}
            sudah terdaftar di katalog kamu (status:{' '}
            {filmSudahAda.status === 'WATCHLIST'
              ? 'Watchlist'
              : 'Sudah Ditonton'}
            ). Tidak perlu ditambahkan lagi ke Watchlist.
          </div>
        )}

        {!isWatchlist && (
          <div className='flex flex-wrap gap-x-6 gap-y-2 md:col-span-2'>
            <label className='flex items-center gap-2.5 text-sm text-[#c5ccd4]'>
              <input
                type='checkbox'
                disabled={favoritPenuh}
                checked={favorit}
                onChange={(e) => setFavorit(e.target.checked)}
                className='h-4 w-4 accent-[#c8a26a]'
              />
              <span>
                Tandai sebagai{' '}
                <strong className='font-semibold text-[#f3f1ec]'>
                  Favorite Film
                </strong>{' '}
                <span className='text-xs text-[#8b95a1]'>
                  ({jumlahFavorit}/4 terisi)
                </span>
              </span>
            </label>

            <label className='flex items-center gap-2.5 text-sm text-[#c5ccd4]'>
              <input
                type='checkbox'
                checked={rewatch || Boolean(filmSudahAda)}
                onChange={(e) => setRewatch(e.target.checked)}
                className='h-4 w-4 accent-[#c8a26a]'
              />
              <span>Tandai sebagai nonton ulang (Rewatch)</span>
            </label>
          </div>
        )}

        <button
          type='submit'
          disabled={submitting || (isWatchlist && Boolean(filmSudahAda))}
          className='rounded-md bg-[#ede8dc] px-4 py-2.5 text-sm font-semibold text-[#111519] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 md:col-span-2'>
          {submitting
            ? 'Menyimpan...'
            : isWatchlist
              ? 'Konfirmasi & Simpan ke Watchlist'
              : 'Konfirmasi & Simpan Film'}
        </button>
      </form>
    </div>
  );
}
