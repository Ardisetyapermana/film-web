/** @format */

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import KartuFilm from '../components/KartuFilm';
import {
  hitungRingkasanKoleksi,
  hitungStatistikFilm,
} from '../utils/filmUtils';

const JUMLAH_PER_MUAT = 6;

export default function Dashboard({ daftarFilm, onSelectFilm }) {
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_MUAT);

  const { total, rataRating, filmTerbaik } = useMemo(
    () => hitungStatistikFilm(daftarFilm),
    [daftarFilm],
  );

  const { totalDitonton, totalWatchlist, totalFavorit } = useMemo(
    () => hitungRingkasanKoleksi(daftarFilm),
    [daftarFilm],
  );

  const filmFavorit = useMemo(
    () => daftarFilm.filter((f) => Boolean(f.favorit)).slice(0, 4),
    [daftarFilm],
  );

  const filmDitonton = useMemo(
    () =>
      daftarFilm
        .filter((f) => (f.status || 'WATCHED') === 'WATCHED')
        .sort((a, b) => {
          const ta = a.tanggalTonton ? new Date(a.tanggalTonton).getTime() : 0;
          const tb = b.tanggalTonton ? new Date(b.tanggalTonton).getTime() : 0;
          if (tb !== ta) return tb - ta;
          return Number(b.id || 0) - Number(a.id || 0);
        }),
    [daftarFilm],
  );

  const filmWatchlist = useMemo(
    () => daftarFilm.filter((f) => f.status === 'WATCHLIST'),
    [daftarFilm],
  );

  const filmDitampilkan = useMemo(
    () => filmDitonton.slice(0, jumlahTampil),
    [filmDitonton, jumlahTampil],
  );

  const masihAda = jumlahTampil < filmDitonton.length;

  const handleMuatLebihBanyak = useCallback(() => {
    setJumlahTampil((prev) => prev + JUMLAH_PER_MUAT);
  }, []);

  return (
    <div className='space-y-12'>
      {/* Editorial Hero Header — satu sumber aksi utama, tanpa duplikasi di Navbar */}
      <section className='border-b border-[#222932] pb-8'>
        <div className='flex flex-wrap items-end justify-between gap-6'>
          <div>
            <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c8a26a]'>
              Jurnal Sinema Pribadi
            </p>
            <h1 className='font-display mt-1.5 text-4xl font-medium tracking-tight text-[#f3f1ec] sm:text-[42px]'>
              Arsip Tontonan CineList
            </h1>
            <p className='mt-2 max-w-xl text-sm leading-relaxed text-[#8e98a4]'>
              Catat film yang telah kamu tonton, simpan ulasan singkat, susun
              daftar tonton, dan temukan rekomendasi baru.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2.5'>
            <Link
              to='/rekomendasi'
              className='rounded-md border border-[#2e3742] bg-[#171c22] px-4 py-2 text-[13px] font-medium text-[#e8e4dc] transition hover:border-[#c8a26a] hover:text-white'>
              Kurator Film
            </Link>
            <Link
              to='/tambah'
              className='rounded-md bg-[#ede8dc] px-4 py-2 text-[13px] font-semibold text-[#111519] transition hover:bg-white'>
              + Log Film
            </Link>
          </div>
        </div>

        {/* Hairline Interactive Stats Strip */}
        <div className='mt-7 grid grid-cols-2 divide-y divide-[#202730] overflow-hidden rounded-lg border border-[#222932] bg-[#14191e] sm:grid-cols-5 sm:divide-x sm:divide-y-0'>
          <Link
            to='/film'
            className='px-4 py-3.5 transition hover:bg-[#1a2027]'>
            <p className='text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e8894]'>
              Total Katalog
            </p>
            <p className='font-display mt-1 text-2xl font-medium text-[#f3f1ec]'>
              {total}
            </p>
          </Link>
          <Link
            to='/film?status=WATCHED'
            className='px-4 py-3.5 transition hover:bg-[#1a2027]'>
            <p className='text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e8894]'>
              Ditonton
            </p>
            <p className='font-display mt-1 text-2xl font-medium text-[#f3f1ec]'>
              {totalDitonton}
            </p>
          </Link>
          <Link
            to='/film?status=WATCHLIST'
            className='px-4 py-3.5 transition hover:bg-[#1a2027]'>
            <p className='text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e8894]'>
              Watchlist
            </p>
            <p className='font-display mt-1 text-2xl font-medium text-[#8bc5e8]'>
              {totalWatchlist}
            </p>
          </Link>
          <Link
            to='/diary'
            className='px-4 py-3.5 transition hover:bg-[#1a2027]'>
            <p className='text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e8894]'>
              Rata-rata Rating
            </p>
            <p className='font-display mt-1 text-2xl font-medium text-[#d4a95a]'>
              ★ {rataRating}
            </p>
          </Link>
          <button
            type='button'
            disabled={!filmTerbaik}
            onClick={() => filmTerbaik && onSelectFilm?.(filmTerbaik)}
            className='col-span-2 px-4 py-3.5 text-left transition hover:bg-[#1a2027] disabled:cursor-default sm:col-span-1'>
            <p className='text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e8894]'>
              Rating Tertinggi
            </p>
            <p className='font-display mt-1.5 truncate text-lg font-medium text-[#f3f1ec]'>
              {filmTerbaik ? filmTerbaik.judul : '—'}
            </p>
          </button>
        </div>
      </section>

      {/* Top 4 Favorite Films */}
      <section>
        <div className='mb-4 flex items-baseline justify-between border-b border-[#222932] pb-2.5'>
          <h2 className='text-xs font-semibold uppercase tracking-[0.2em] text-[#c8a26a]'>
            Favorite Films ({totalFavorit}/4)
          </h2>
          <span className='text-xs text-[#7e8894]'>
            Pilih poster untuk melihat ulasan atau mengubah favorit
          </span>
        </div>

        {filmFavorit.length === 0 ? (
          <p className='rounded-lg border border-dashed border-[#2a323c] bg-[#151a1f] p-6 text-center text-sm text-[#8b95a1]'>
            Belum ada film favorit. Buka salah satu film lalu pilih &ldquo;Jadikan
            Favorit&rdquo;.
          </p>
        ) : (
          <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
            {filmFavorit.map((f) => (
              <KartuFilm
                key={f.id}
                {...f}
                onSelect={() => onSelectFilm?.(f)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Baru Ditonton (Load More) */}
      <section>
        <div className='mb-4 flex items-baseline justify-between border-b border-[#222932] pb-2.5'>
          <h2 className='text-xs font-semibold uppercase tracking-[0.2em] text-[#c5ccd4]'>
            Baru Ditonton
          </h2>
          <span className='text-xs text-[#7e8894]'>
            Menampilkan {filmDitampilkan.length} dari {filmDitonton.length} film
          </span>
        </div>

        {filmDitampilkan.length === 0 ? (
          <p className='rounded-lg border border-[#222932] bg-[#151a1f] p-6 text-center text-sm text-[#8b95a1]'>
            Belum ada film yang ditonton. Mulai catat lewat tombol + Log Film.
          </p>
        ) : (
          <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6'>
            {filmDitampilkan.map((f) => (
              <KartuFilm
                key={f.id}
                {...f}
                onSelect={() => onSelectFilm?.(f)}
              />
            ))}
          </div>
        )}

        {masihAda && (
          <div className='mt-7 text-center'>
            <button
              type='button'
              onClick={handleMuatLebihBanyak}
              className='rounded-md border border-[#2e3742] bg-[#171c22] px-5 py-2 text-[13px] font-medium text-[#e8e4dc] transition hover:border-[#c8a26a] hover:text-white'>
              Muat Lebih Banyak ({filmDitonton.length - filmDitampilkan.length}{' '}
              tersisa)
            </button>
          </div>
        )}
      </section>

      {/* Watchlist Preview */}
      {filmWatchlist.length > 0 && (
        <section>
          <div className='mb-4 flex items-baseline justify-between border-b border-[#222932] pb-2.5'>
            <h2 className='text-xs font-semibold uppercase tracking-[0.2em] text-[#8bc5e8]'>
              Watchlist ({filmWatchlist.length})
            </h2>
            <Link
              to='/film?status=WATCHLIST'
              className='text-xs font-medium text-[#8e98a4] hover:text-[#f3f1ec]'>
              Lihat semua Watchlist →
            </Link>
          </div>
          <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6'>
            {filmWatchlist.slice(0, 6).map((f) => (
              <KartuFilm
                key={f.id}
                {...f}
                onSelect={() => onSelectFilm?.(f)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
