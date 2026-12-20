/** @format */

import { useEffect, useId, useState } from 'react';
import { formatBintang } from '../utils/filmUtils';

const inputCls =
  'w-full rounded-md border border-[#2a333d] bg-[#101418] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none';

function toInputDate(tgl) {
  if (!tgl) return new Date().toISOString().slice(0, 10);
  const d = new Date(tgl);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function formatTanggalLengkap(tgl) {
  if (!tgl) return '-';
  const d = new Date(tgl);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function DiaryEntryModal({
  entry,
  onClose,
  onUpdateEntry,
  onDeleteEntry,
  onOpenFilmDetail,
}) {
  const titleId = useId();
  const uid = useId();
  const film = entry.film;
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmHapus, setConfirmHapus] = useState(false);
  const [error, setError] = useState('');

  const [tanggalTonton, setTanggalTonton] = useState(
    toInputDate(entry.tanggalTonton),
  );
  const [rating, setRating] = useState(String(entry.rating ?? 0));
  const [ulasan, setUlasan] = useState(entry.ulasan || '');
  const [rewatch, setRewatch] = useState(Boolean(entry.rewatch));

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleMulaiEdit = () => {
    setError('');
    setTanggalTonton(toInputDate(entry.tanggalTonton));
    setRating(String(entry.rating ?? 0));
    setUlasan(entry.ulasan || '');
    setRewatch(Boolean(entry.rewatch));
    setEditMode(true);
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    const ratingNum = rating === '' ? 0 : Number(rating);
    if (Number.isNaN(ratingNum) || ratingNum < 0 || ratingNum > 10) {
      setError('Rating harus berupa angka antara 0 dan 10.');
      return;
    }
    if (!tanggalTonton) {
      setError('Tanggal tonton wajib diisi.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onUpdateEntry(entry.id, {
        tanggalTonton,
        rating: ratingNum,
        ulasan: ulasan.trim() || null,
        rewatch,
      });
      setEditMode(false);
    } catch (err) {
      setError(err?.message || 'Gagal memperbarui catatan tontonan.');
    } finally {
      setSaving(false);
    }
  };

  const handleHapus = async () => {
    setSaving(true);
    try {
      await onDeleteEntry(entry.id);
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
        className='max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#2a333d] bg-[#161b20] p-6 text-[#e8e4dc] shadow-2xl'
        onClick={(e) => e.stopPropagation()}>
        {/* Header khusus Entri Diary */}
        <div className='mb-5 flex items-start justify-between gap-4 border-b border-[#222932] pb-4'>
          <div className='flex items-start gap-3.5'>
            {film?.posterUrl && (
              <img
                src={film.posterUrl}
                alt={`Poster ${film.judul}`}
                className='h-20 w-14 shrink-0 rounded border border-[#2a333d] object-cover'
              />
            )}
            <div>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c8a26a]'>
                  Catatan Tontonan
                </span>
                {entry.rewatch && (
                  <span className='rounded border border-[#273f54] bg-[#162430] px-2 py-0.5 text-[10px] font-medium text-[#8bc5e8]'>
                    Nonton ulang
                  </span>
                )}
              </div>
              <h2
                id={titleId}
                className='font-display mt-1 text-2xl font-medium tracking-tight text-[#f3f1ec]'>
                {film?.judul || 'Film'}{' '}
                {film?.tahun && (
                  <span className='text-base font-normal text-[#8b95a1]'>
                    ({film.tahun})
                  </span>
                )}
              </h2>
              {film && (
                <button
                  type='button'
                  onClick={() => onOpenFilmDetail?.(film.id)}
                  className='mt-1 text-xs font-medium text-[#8bc5e8] transition hover:text-white'>
                  Lihat detail film di katalog →
                </button>
              )}
            </div>
          </div>

          <button
            type='button'
            onClick={onClose}
            aria-label='Tutup catatan diary'
            className='rounded-md border border-[#2a333d] px-2.5 py-1 text-xs font-medium text-[#9ca6b2] hover:border-[#c8a26a] hover:text-white'>
            Tutup
          </button>
        </div>

        {!editMode ? (
          <div className='space-y-5'>
            <div className='grid grid-cols-2 gap-3 rounded-lg border border-[#222a33] bg-[#111519] p-4'>
              <div>
                <p className='text-[10px] font-semibold uppercase tracking-widest text-[#7e8894]'>
                  Ditonton Pada
                </p>
                <p className='mt-1 text-sm font-medium text-[#f3f1ec]'>
                  {formatTanggalLengkap(entry.tanggalTonton)}
                </p>
              </div>
              <div>
                <p className='text-[10px] font-semibold uppercase tracking-widest text-[#7e8894]'>
                  Rating Tontonan Ini
                </p>
                <p className='mt-1 text-base font-semibold text-[#d4a95a]'>
                  {Number(entry.rating) > 0
                    ? `${formatBintang(entry.rating)} (${entry.rating}/10)`
                    : 'Tanpa rating'}
                </p>
              </div>
            </div>

            <div>
              <h3 className='mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#8b95a1]'>
                Ulasan Saat Menonton
              </h3>
              <p className='font-display rounded-lg border border-[#222a33] bg-[#111519] p-4 text-base italic leading-relaxed text-[#e0dcd3]'>
                {entry.ulasan || (
                  <span className='not-italic text-sm text-[#68727f]'>
                    Tidak ada ulasan tertulis untuk tontonan ini.
                  </span>
                )}
              </p>
            </div>

            <div className='flex flex-wrap items-center justify-between gap-2 border-t border-[#222932] pt-4'>
              <button
                type='button'
                onClick={handleMulaiEdit}
                className='rounded-md bg-[#ede8dc] px-4 py-1.5 text-xs font-semibold text-[#111519] transition hover:bg-white'>
                Sunting Catatan Ini
              </button>

              {!confirmHapus ? (
                <button
                  type='button'
                  onClick={() => setConfirmHapus(true)}
                  className='rounded-md border border-[#4a2626] px-3 py-1.5 text-xs font-medium text-[#e08b8b] hover:bg-[#2a1616]'>
                  Hapus Entri Diary
                </button>
              ) : (
                <div className='flex flex-wrap items-center gap-2'>
                  <span className='text-[11px] text-[#e08b8b]'>
                    Hanya hapus entri ini (film tetap di katalog)?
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
        ) : (
          <form onSubmit={handleSimpan} className='space-y-4'>
            {error && (
              <p className='rounded border border-[#542a2a] bg-[#241414] px-3 py-2 text-xs text-[#f0a8a8]'>
                {error}
              </p>
            )}
            <div className='grid gap-3.5 sm:grid-cols-2'>
              <div>
                <label
                  htmlFor={`${uid}-tanggal`}
                  className='mb-1 block text-xs text-[#9ca6b2]'>
                  Tanggal Tonton
                </label>
                <input
                  id={`${uid}-tanggal`}
                  type='date'
                  className={inputCls}
                  value={tanggalTonton}
                  onChange={(e) => setTanggalTonton(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor={`${uid}-rating`}
                  className='mb-1 block text-xs text-[#9ca6b2]'>
                  Rating (0–10)
                </label>
                <input
                  id={`${uid}-rating`}
                  type='number'
                  step='0.1'
                  min='0'
                  max='10'
                  className={inputCls}
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`${uid}-ulasan`}
                className='mb-1 block text-xs text-[#9ca6b2]'>
                Ulasan Tontonan Ini
              </label>
              <textarea
                id={`${uid}-ulasan`}
                rows={4}
                className={inputCls}
                value={ulasan}
                onChange={(e) => setUlasan(e.target.value)}
                placeholder='Tulis kesanmu saat menonton kali ini...'
              />
            </div>

            <label className='flex items-center gap-2 text-xs text-[#c5ccd4]'>
              <input
                type='checkbox'
                checked={rewatch}
                onChange={(e) => setRewatch(e.target.checked)}
                className='h-4 w-4 accent-[#c8a26a]'
              />
              <span>Tandai sebagai nonton ulang (Rewatch)</span>
            </label>

            <div className='flex justify-end gap-2 border-t border-[#222932] pt-3'>
              <button
                type='button'
                onClick={() => setEditMode(false)}
                className='rounded-md border border-[#2e3742] bg-[#1b2128] px-4 py-2 text-xs text-[#c5ccd4] hover:text-white'>
                Batal
              </button>
              <button
                type='submit'
                disabled={saving}
                className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] hover:bg-white disabled:opacity-50'>
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
