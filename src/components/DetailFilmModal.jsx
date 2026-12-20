/** @format */

import { useEffect, useId, useState } from 'react';
import { formatBintang, validasiFilm } from '../utils/filmUtils';
import { GENRE_OPTIONS } from '../constants/genres';

const inputCls =
  'w-full rounded-md border border-[#2a333d] bg-[#101418] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none';

function formatTanggalSingkat(tgl) {
  if (!tgl) return '-';
  const d = new Date(tgl);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function DetailFilmModal({
  film,
  jumlahFavorit,
  onClose,
  onUpdate,
  onDelete,
  onCreateDiaryEntry,
  onOpenDiaryEntry,
}) {
  const titleId = useId();
  const uid = useId();
  const [mode, setMode] = useState('VIEW'); // 'VIEW' | 'LOG' | 'EDIT'
  const [saving, setSaving] = useState(false);
  const [confirmHapus, setConfirmHapus] = useState(false);
  const [errors, setErrors] = useState({});
  const [logError, setLogError] = useState('');

  const riwayatTonton = Array.isArray(film.diaryEntries)
    ? film.diaryEntries
    : [];
  const isWatchlist = (film.status || 'WATCHED') === 'WATCHLIST';
  const favoritPenuh = !film.favorit && jumlahFavorit >= 4;

  // Form singkat untuk mencatat tontonan baru (atau memindahkan Watchlist -> Ditonton)
  const [logForm, setLogForm] = useState({
    tanggalTonton: new Date().toISOString().slice(0, 10),
    rating: '',
    ulasan: '',
    rewatch: riwayatTonton.length > 0,
  });

  // Form edit metadata katalog film (tidak mencampuri catatan diary)
  const [editForm, setEditForm] = useState({
    judul: film.judul || '',
    sutradara: film.sutradara || '',
    tahun: String(film.tahun || ''),
    genre: film.genre || 'Drama',
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleBukaEditInfo = () => {
    setErrors({});
    setEditForm({
      judul: film.judul || '',
      sutradara: film.sutradara || '',
      tahun: String(film.tahun || ''),
      genre: film.genre || 'Drama',
    });
    setMode('EDIT');
  };

  const handleBukaFormLog = () => {
    setLogError('');
    setLogForm({
      tanggalTonton: new Date().toISOString().slice(0, 10),
      rating: '',
      ulasan: '',
      rewatch: riwayatTonton.length > 0,
    });
    setMode('LOG');
  };

  const handleSimpanLog = async (e) => {
    e.preventDefault();
    const ratingKosong = logForm.rating === '';
    const ratingNum = ratingKosong ? 0 : Number(logForm.rating);
    if (
      !ratingKosong &&
      (Number.isNaN(ratingNum) || ratingNum < 0 || ratingNum > 10)
    ) {
      setLogError('Rating harus berupa angka antara 0 dan 10.');
      return;
    }
    if (!logForm.tanggalTonton) {
      setLogError('Tanggal tonton wajib diisi.');
      return;
    }

    setLogError('');
    setSaving(true);
    try {
      await onCreateDiaryEntry({
        filmId: film.id,
        tanggalTonton: logForm.tanggalTonton,
        rating: ratingNum,
        ulasan: logForm.ulasan.trim() || null,
        rewatch: logForm.rewatch,
      });
      setMode('VIEW');
    } catch (err) {
      setLogError(err?.message || 'Gagal mencatat tontonan ke diary.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFavorit = async () => {
    if (favoritPenuh || isWatchlist) return;
    setSaving(true);
    try {
      await onUpdate(film.id, { favorit: !film.favorit });
    } catch {
      // Error & modal login 401 sudah ditangani di App.jsx
    } finally {
      setSaving(false);
    }
  };

  const handleSimpanEditInfo = async (e) => {
    e.preventDefault();
    const cek = validasiFilm({
      judul: editForm.judul,
      sutradara: editForm.sutradara,
      tahun: Number(editForm.tahun),
      genre: editForm.genre,
      rating: Number(film.rating || 0),
      status: film.status || 'WATCHED',
    });
    if (!cek.valid) {
      setErrors(cek.errors);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await onUpdate(film.id, {
        judul: editForm.judul.trim(),
        sutradara: editForm.sutradara.trim(),
        tahun: Number(editForm.tahun),
        genre: editForm.genre.trim(),
      });
      setMode('VIEW');
    } catch {
      // Error & modal login 401 sudah ditangani di App.jsx
    } finally {
      setSaving(false);
    }
  };

  const handleHapus = async () => {
    setSaving(true);
    try {
      await onDelete(film.id);
      onClose();
    } catch {
      // Error & modal login 401 sudah ditangani di App.jsx
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm'
      onClick={onClose}>
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        className='max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#2a333d] bg-[#161b20] p-6 text-[#e8e4dc] shadow-2xl'
        onClick={(e) => e.stopPropagation()}>
        {/* Header Film */}
        <div className='mb-5 flex items-start justify-between gap-4'>
          <div className='flex items-start gap-4'>
            {film.posterUrl && (
              <img
                src={film.posterUrl}
                alt={`Poster ${film.judul}`}
                className='hidden h-28 w-20 shrink-0 rounded-md border border-[#2a333d] object-cover sm:block'
              />
            )}
            <div>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='rounded border border-[#2a333d] bg-[#1e242c] px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-[#b6bec8]'>
                  {film.genre}
                </span>
                <span
                  className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                    isWatchlist
                      ? 'border-[#273f54] bg-[#162430] text-[#8bc5e8]'
                      : 'border-[#264234] bg-[#15261e] text-[#7dd3a8]'
                  }`}>
                  {isWatchlist ? 'Watchlist' : 'Sudah Ditonton'}
                </span>
                {film.favorit && (
                  <span className='rounded border border-[#4f3e22] bg-[#2a2114] px-2 py-0.5 text-[11px] font-medium text-[#e6be74]'>
                    Top Favorit
                  </span>
                )}
              </div>
              <h2
                id={titleId}
                className='font-display mt-2.5 text-3xl font-medium tracking-tight text-[#f3f1ec]'>
                {film.judul}{' '}
                <span className='text-xl font-normal text-[#8b95a1]'>
                  ({film.tahun})
                </span>
              </h2>
              <p className='mt-0.5 text-sm text-[#9ca6b2]'>
                Disutradarai oleh{' '}
                <span className='font-medium text-[#e8e4dc]'>
                  {film.sutradara}
                </span>
              </p>
            </div>
          </div>
          <button
            type='button'
            onClick={onClose}
            aria-label='Tutup detail'
            className='rounded-md border border-[#2a333d] px-2.5 py-1 text-xs font-medium text-[#9ca6b2] hover:border-[#c8a26a] hover:text-white'>
            Tutup
          </button>
        </div>

        {/* MODE VIEW: Ringkasan + Riwayat Tonton + Aksi Katalog */}
        {mode === 'VIEW' && (
          <div className='space-y-5'>
            <div className='grid grid-cols-2 gap-4 rounded-lg border border-[#222a33] bg-[#111519] p-4 sm:grid-cols-3'>
              <div>
                <p className='text-[11px] uppercase tracking-wider text-[#7e8894]'>
                  Rating Terbaru
                </p>
                <p className='mt-1 text-base font-semibold text-[#d4a95a]'>
                  {isWatchlist || !Number(film.rating)
                    ? '—'
                    : `${formatBintang(film.rating)} (${film.rating})`}
                </p>
              </div>
              <div>
                <p className='text-[11px] uppercase tracking-wider text-[#7e8894]'>
                  Total Ditonton
                </p>
                <p className='mt-1 text-sm font-medium text-[#e8e4dc]'>
                  {riwayatTonton.length > 0
                    ? `${riwayatTonton.length}× di Diary`
                    : isWatchlist
                      ? 'Belum ditonton'
                      : 'Belum ada entri'}
                </p>
              </div>
              <div>
                <p className='text-[11px] uppercase tracking-wider text-[#7e8894]'>
                  Terakhir Ditonton
                </p>
                <p className='mt-1 text-sm font-medium text-[#e8e4dc]'>
                  {riwayatTonton[0]
                    ? formatTanggalSingkat(riwayatTonton[0].tanggalTonton)
                    : '—'}
                </p>
              </div>
            </div>

            {/* Catatan Watchlist bila masih di Watchlist */}
            {isWatchlist && film.ulasan && (
              <div>
                <h3 className='mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#8bc5e8]'>
                  Catatan Watchlist
                </h3>
                <p className='rounded-lg border border-[#222a33] bg-[#111519] p-3.5 text-sm text-[#c5ccd4]'>
                  {film.ulasan}
                </p>
              </div>
            )}

            {/* Riwayat Tonton di Diary */}
            <div>
              <div className='mb-2 flex items-center justify-between'>
                <h3 className='text-[11px] font-semibold uppercase tracking-widest text-[#8b95a1]'>
                  Riwayat Tontonan ({riwayatTonton.length})
                </h3>
                {riwayatTonton.length > 0 && (
                  <span className='text-[11px] text-[#6d7784]'>
                    Klik catatan untuk sunting atau hapus entri
                  </span>
                )}
              </div>

              {riwayatTonton.length === 0 ? (
                <p className='rounded-lg border border-dashed border-[#2a333d] bg-[#111519] p-4 text-center text-xs text-[#7e8894]'>
                  Belum ada catatan tontonan untuk film ini. Klik{' '}
                  <strong className='text-[#e8e4dc]'>
                    {isWatchlist ? 'Tandai Sudah Ditonton' : '+ Catat Tontonan'}
                  </strong>{' '}
                  untuk mencatat tanggal, rating, dan ulasanmu.
                </p>
              ) : (
                <div className='divide-y divide-[#1f262e] overflow-hidden rounded-lg border border-[#222a33] bg-[#111519]'>
                  {riwayatTonton.map((entry) => (
                    <button
                      key={entry.id}
                      type='button'
                      onClick={() => onOpenDiaryEntry?.(entry.id)}
                      className='flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#192027]'>
                      <div className='min-w-0 flex-1'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <span className='text-xs font-semibold text-[#e8e4dc]'>
                            {formatTanggalSingkat(entry.tanggalTonton)}
                          </span>
                          {entry.rewatch && (
                            <span className='rounded border border-[#273f54] bg-[#162430] px-1.5 py-0.5 text-[10px] font-medium text-[#8bc5e8]'>
                              Nonton ulang
                            </span>
                          )}
                        </div>
                        {entry.ulasan ? (
                          <p className='font-display mt-1 line-clamp-2 text-sm italic text-[#c9c4ba]'>
                            &ldquo;{entry.ulasan}&rdquo;
                          </p>
                        ) : (
                          <p className='mt-0.5 text-xs text-[#68727f]'>
                            Tanpa ulasan
                          </p>
                        )}
                      </div>
                      <span className='shrink-0 text-xs font-medium text-[#d4a95a]'>
                        {Number(entry.rating) > 0
                          ? `${formatBintang(entry.rating)} (${entry.rating})`
                          : '—'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Aksi Katalog */}
            <div className='flex flex-wrap items-center justify-between gap-2 border-t border-[#222a33] pt-4'>
              <div className='flex flex-wrap gap-2'>
                <button
                  type='button'
                  disabled={saving}
                  onClick={handleBukaFormLog}
                  className='rounded-md bg-[#ede8dc] px-3.5 py-1.5 text-xs font-semibold text-[#111519] transition hover:bg-white disabled:opacity-50'>
                  {isWatchlist
                    ? 'Tandai Sudah Ditonton'
                    : '+ Catat Tontonan'}
                </button>

                {!isWatchlist && (
                  <button
                    type='button'
                    disabled={saving || favoritPenuh}
                    onClick={handleToggleFavorit}
                    title={
                      favoritPenuh
                        ? 'Maksimal 4 Favorite Films (hapus salah satu favorit dulu)'
                        : 'Atur status Top 4 Favorit'
                    }
                    className={`rounded-md border px-3.5 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      film.favorit
                        ? 'border-[#c8a26a] bg-[#2a2114] text-[#e6be74]'
                        : 'border-[#2e3742] bg-[#1b2128] text-[#e8e4dc] hover:border-[#c8a26a]'
                    }`}>
                    {film.favorit
                      ? 'Hapus dari Favorit'
                      : `Jadikan Favorit (${jumlahFavorit}/4)`}
                  </button>
                )}

                <button
                  type='button'
                  onClick={handleBukaEditInfo}
                  className='rounded-md border border-[#2e3742] bg-[#1b2128] px-3.5 py-1.5 text-xs font-medium text-[#e8e4dc] hover:border-[#c8a26a]'>
                  Edit Info Film
                </button>
              </div>

              {!confirmHapus ? (
                <button
                  type='button'
                  onClick={() => setConfirmHapus(true)}
                  className='rounded-md border border-[#4a2626] px-3 py-1.5 text-xs font-medium text-[#e08b8b] hover:bg-[#2a1616]'>
                  Hapus Film
                </button>
              ) : (
                <div className='flex flex-wrap items-center gap-2'>
                  <span className='text-[11px] text-[#e08b8b]'>
                    Hapus film &amp; semua riwayat diary-nya?
                  </span>
                  <button
                    type='button'
                    disabled={saving}
                    onClick={handleHapus}
                    className='rounded-md bg-[#9f2b2b] px-3 py-1 text-xs font-semibold text-[#faf5f5] hover:bg-[#b53333]'>
                    Ya, Hapus
                  </button>
                  <button
                    type='button'
                    onClick={() => setConfirmHapus(false)}
                    className='rounded-md border border-[#2e3742] px-2.5 py-1 text-xs text-[#a5aeb8]'>
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE LOG: Form Singkat Catat Tontonan / Selesai dari Watchlist */}
        {mode === 'LOG' && (
          <form onSubmit={handleSimpanLog} className='space-y-4'>
            <div className='rounded-md border border-[#222a33] bg-[#111519] px-3.5 py-2.5 text-xs text-[#9ca6b2]'>
              {isWatchlist
                ? 'Masukkan tanggal, rating, dan ulasanmu sendiri untuk memindahkan film ini dari Watchlist ke Diary.'
                : 'Catat tontonan baru di Diary. Riwayat tontonan sebelumnya tidak akan ditimpa.'}
            </div>

            {logError && (
              <p className='rounded border border-[#542a2a] bg-[#241414] px-3 py-2 text-xs text-[#f0a8a8]'>
                {logError}
              </p>
            )}

            <div className='grid gap-3.5 sm:grid-cols-2'>
              <div>
                <label
                  htmlFor={`${uid}-log-tanggal`}
                  className='mb-1 block text-xs text-[#9ca6b2]'>
                  Tanggal Tonton
                </label>
                <input
                  id={`${uid}-log-tanggal`}
                  type='date'
                  className={inputCls}
                  value={logForm.tanggalTonton}
                  onChange={(e) =>
                    setLogForm({ ...logForm, tanggalTonton: e.target.value })
                  }
                />
              </div>
              <div>
                <label
                  htmlFor={`${uid}-log-rating`}
                  className='mb-1 block text-xs text-[#9ca6b2]'>
                  Rating (0–10, opsional)
                </label>
                <input
                  id={`${uid}-log-rating`}
                  type='number'
                  step='0.1'
                  min='0'
                  max='10'
                  placeholder='Contoh: 8.5'
                  className={inputCls}
                  value={logForm.rating}
                  onChange={(e) =>
                    setLogForm({ ...logForm, rating: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${uid}-log-ulasan`}
                className='mb-1 block text-xs text-[#9ca6b2]'>
                Ulasan (opsional)
              </label>
              <textarea
                id={`${uid}-log-ulasan`}
                rows={3}
                className={inputCls}
                placeholder='Tulis kesanmu setelah menonton film ini...'
                value={logForm.ulasan}
                onChange={(e) =>
                  setLogForm({ ...logForm, ulasan: e.target.value })
                }
              />
            </div>

            <label className='flex items-center gap-2 text-xs text-[#c5ccd4]'>
              <input
                type='checkbox'
                checked={logForm.rewatch}
                onChange={(e) =>
                  setLogForm({ ...logForm, rewatch: e.target.checked })
                }
                className='h-4 w-4 accent-[#c8a26a]'
              />
              <span>Tandai sebagai nonton ulang (Rewatch)</span>
            </label>

            <div className='flex justify-end gap-2 border-t border-[#222a33] pt-3'>
              <button
                type='button'
                onClick={() => setMode('VIEW')}
                className='rounded-md border border-[#2e3742] bg-[#1b2128] px-4 py-2 text-xs text-[#c5ccd4] hover:text-white'>
                Batal
              </button>
              <button
                type='submit'
                disabled={saving}
                className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] hover:bg-white disabled:opacity-50'>
                {saving ? 'Menyimpan...' : 'Simpan ke Diary'}
              </button>
            </div>
          </form>
        )}

        {/* MODE EDIT: Khusus Info Katalog Film */}
        {mode === 'EDIT' && (
          <form
            onSubmit={handleSimpanEditInfo}
            className='grid gap-3.5 sm:grid-cols-2'>
            <div>
              <label
                htmlFor={`${uid}-edit-judul`}
                className='mb-1 block text-xs text-[#9ca6b2]'>
                Judul
              </label>
              <input
                id={`${uid}-edit-judul`}
                className={inputCls}
                value={editForm.judul}
                onChange={(e) =>
                  setEditForm({ ...editForm, judul: e.target.value })
                }
              />
              {errors.judul && (
                <p className='mt-1 text-xs text-[#e08b8b]'>{errors.judul}</p>
              )}
            </div>
            <div>
              <label
                htmlFor={`${uid}-edit-sutradara`}
                className='mb-1 block text-xs text-[#9ca6b2]'>
                Sutradara
              </label>
              <input
                id={`${uid}-edit-sutradara`}
                className={inputCls}
                value={editForm.sutradara}
                onChange={(e) =>
                  setEditForm({ ...editForm, sutradara: e.target.value })
                }
              />
              {errors.sutradara && (
                <p className='mt-1 text-xs text-[#e08b8b]'>
                  {errors.sutradara}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor={`${uid}-edit-tahun`}
                className='mb-1 block text-xs text-[#9ca6b2]'>
                Tahun
              </label>
              <input
                id={`${uid}-edit-tahun`}
                type='number'
                className={inputCls}
                value={editForm.tahun}
                onChange={(e) =>
                  setEditForm({ ...editForm, tahun: e.target.value })
                }
              />
              {errors.tahun && (
                <p className='mt-1 text-xs text-[#e08b8b]'>{errors.tahun}</p>
              )}
            </div>
            <div>
              <label
                htmlFor={`${uid}-edit-genre`}
                className='mb-1 block text-xs text-[#9ca6b2]'>
                Genre
              </label>
              <select
                id={`${uid}-edit-genre`}
                className={inputCls}
                value={editForm.genre}
                onChange={(e) =>
                  setEditForm({ ...editForm, genre: e.target.value })
                }>
                {GENRE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className='flex justify-end gap-2 border-t border-[#222a33] pt-3 sm:col-span-2'>
              <button
                type='button'
                onClick={() => setMode('VIEW')}
                className='rounded-md border border-[#2e3742] bg-[#1b2128] px-4 py-2 text-xs text-[#c5ccd4] hover:text-white'>
                Batal
              </button>
              <button
                type='submit'
                disabled={saving}
                className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] hover:bg-white disabled:opacity-50'>
                {saving ? 'Menyimpan...' : 'Simpan Info Film'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
