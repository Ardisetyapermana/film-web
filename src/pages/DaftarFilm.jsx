/** @format */

import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import KartuFilm from '../components/KartuFilm';
import {
  filterFilm,
  formatBintang,
  urutkanFilm,
} from '../utils/filmUtils';
import { useDebounce } from '../hooks/useDebounce';

const ITEM_PER_HALAMAN = 8;

export default function DaftarFilm({ daftarFilm, onSelectFilm }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFromUrl = (searchParams.get('status') || 'SEMUA').toUpperCase();
  const statusDipilih = ['SEMUA', 'WATCHED', 'WATCHLIST'].includes(
    statusFromUrl,
  )
    ? statusFromUrl
    : 'SEMUA';

  const [kataKunci, setKataKunci] = useState('');
  const [genreDipilih, setGenreDipilih] = useState('Semua');
  const [urutan, setUrutan] = useState('TERBARU');
  const [modeTampilan, setModeTampilan] = useState('GRID');
  const [halaman, setHalaman] = useState(1);

  const kataKunciDebounced = useDebounce(kataKunci, 300);

  const daftarGenre = useMemo(
    () => ['Semua', ...new Set(daftarFilm.map((film) => film.genre))],
    [daftarFilm],
  );

  const hasilFilter = useMemo(() => {
    const tersaring = filterFilm(
      daftarFilm,
      kataKunciDebounced,
      genreDipilih,
      statusDipilih,
    );
    return urutkanFilm(tersaring, urutan);
  }, [daftarFilm, kataKunciDebounced, genreDipilih, statusDipilih, urutan]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(hasilFilter.length / ITEM_PER_HALAMAN),
  );
  const halamanAktif = Math.min(halaman, totalHalaman);

  const dataHalaman = useMemo(() => {
    const mulai = (halamanAktif - 1) * ITEM_PER_HALAMAN;
    return hasilFilter.slice(mulai, mulai + ITEM_PER_HALAMAN);
  }, [hasilFilter, halamanAktif]);

  const handleUbahCari = useCallback((e) => {
    setKataKunci(e.target.value);
    setHalaman(1);
  }, []);

  const handleUbahGenre = useCallback((e) => {
    setGenreDipilih(e.target.value);
    setHalaman(1);
  }, []);

  const handleUbahStatus = useCallback(
    (statusBaru) => {
      if (statusBaru === 'SEMUA') {
        setSearchParams({});
      } else {
        setSearchParams({ status: statusBaru });
      }
      setHalaman(1);
    },
    [setSearchParams],
  );

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4 border-b border-[#222932] pb-5'>
        <div>
          <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c8a26a]'>
            Koleksi
          </p>
          <h1 className='font-display mt-1 text-3xl font-medium tracking-tight text-[#f3f1ec]'>
            Katalog Films
          </h1>
          <p className='mt-1 text-xs text-[#8e98a4]'>
            Saring koleksi berdasarkan status, genre, urutan rating, atau cari
            berdasarkan judul dan sutradara.
          </p>
        </div>

        <div className='flex overflow-hidden rounded-md border border-[#2a333d] bg-[#151a1f] text-xs font-medium'>
          <button
            type='button'
            onClick={() => setModeTampilan('GRID')}
            className={`px-3.5 py-1.5 transition ${
              modeTampilan === 'GRID'
                ? 'bg-[#ede8dc] font-semibold text-[#111519]'
                : 'text-[#9ca6b2] hover:text-white'
            }`}>
            Grid Poster
          </button>
          <button
            type='button'
            onClick={() => setModeTampilan('TABEL')}
            className={`px-3.5 py-1.5 transition ${
              modeTampilan === 'TABEL'
                ? 'bg-[#ede8dc] font-semibold text-[#111519]'
                : 'text-[#9ca6b2] hover:text-white'
            }`}>
            Tabel
          </button>
        </div>
      </div>

      {/* Filter Status + Pencarian */}
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2'>
          {[
            { key: 'SEMUA', label: 'Semua' },
            { key: 'WATCHED', label: 'Sudah Ditonton' },
            { key: 'WATCHLIST', label: 'Watchlist' },
          ].map((tab) => (
            <button
              key={tab.key}
              type='button'
              onClick={() => handleUbahStatus(tab.key)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                statusDipilih === tab.key
                  ? 'bg-[#ede8dc] font-semibold text-[#111519]'
                  : 'border border-[#2a333d] bg-[#151a1f] text-[#9ca6b2] hover:border-[#c8a26a] hover:text-[#f3f1ec]'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className='grid gap-3 sm:grid-cols-12'>
          <input
            type='text'
            value={kataKunci}
            onChange={handleUbahCari}
            aria-label='Cari judul atau sutradara'
            placeholder='Cari judul atau sutradara...'
            className='rounded-md border border-[#2a333d] bg-[#151a1f] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none sm:col-span-6'
          />
          <select
            value={genreDipilih}
            onChange={handleUbahGenre}
            aria-label='Filter genre'
            className='rounded-md border border-[#2a333d] bg-[#151a1f] px-3 py-2 text-sm text-[#e8e4dc] focus:border-[#c8a26a] focus:outline-none sm:col-span-3'>
            {daftarGenre.map((genre) => (
              <option key={genre} value={genre}>
                Genre: {genre}
              </option>
            ))}
          </select>
          <select
            value={urutan}
            onChange={(e) => setUrutan(e.target.value)}
            aria-label='Urutkan film'
            className='rounded-md border border-[#2a333d] bg-[#151a1f] px-3 py-2 text-sm text-[#e8e4dc] focus:border-[#c8a26a] focus:outline-none sm:col-span-3'>
            <option value='TERBARU'>Urutkan: Terbaru</option>
            <option value='RATING'>Rating Tertinggi</option>
            <option value='TAHUN'>Tahun Rilis Terbaru</option>
            <option value='JUDUL'>Judul (A–Z)</option>
          </select>
        </div>
      </div>

      {hasilFilter.length === 0 ? (
        <div className='rounded-lg border border-[#222932] bg-[#151a1f] p-8 text-center'>
          <p className='text-sm text-[#8b95a1]'>
            Belum ada data film yang cocok dengan filter ini.
          </p>
          <div className='mt-4 flex flex-wrap justify-center gap-2'>
            {(kataKunci || genreDipilih !== 'Semua' || statusDipilih !== 'SEMUA') && (
              <button
                type='button'
                onClick={() => {
                  setKataKunci('');
                  setGenreDipilih('Semua');
                  setUrutan('TERBARU');
                  setSearchParams({});
                  setHalaman(1);
                }}
                className='rounded-md border border-[#2e3742] bg-[#1b2128] px-3.5 py-1.5 text-xs font-medium text-[#e8e4dc] hover:border-[#c8a26a]'>
                Reset Filter
              </button>
            )}
            {statusDipilih === 'WATCHLIST' && (
              <Link
                to='/rekomendasi'
                className='rounded-md bg-[#ede8dc] px-3.5 py-1.5 text-xs font-semibold text-[#111519] hover:bg-white'>
                Cari lewat Kurator Film
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          {modeTampilan === 'GRID' ? (
            <div className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
              {dataHalaman.map((f) => (
                <KartuFilm
                  key={f.id}
                  {...f}
                  onSelect={() => onSelectFilm?.(f)}
                />
              ))}
            </div>
          ) : (
            <div className='overflow-x-auto rounded-lg border border-[#222932] bg-[#151a1f]'>
              <table className='w-full text-left text-sm'>
                <thead className='border-b border-[#222932] bg-[#111519] text-[11px] uppercase tracking-wider text-[#7e8894]'>
                  <tr>
                    <th className='p-3'>No</th>
                    <th className='p-3'>Judul</th>
                    <th className='p-3'>Sutradara</th>
                    <th className='p-3'>Tahun</th>
                    <th className='p-3'>Genre</th>
                    <th className='p-3'>Status</th>
                    <th className='p-3'>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {dataHalaman.map((f, i) => (
                    <tr
                      key={f.id}
                      tabIndex={0}
                      onClick={() => onSelectFilm?.(f)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectFilm?.(f);
                        }
                      }}
                      className='cursor-pointer border-t border-[#1e242c] transition hover:bg-[#1c222a] focus:bg-[#1c222a] focus:outline-none'>
                      <td className='p-3 text-[#7e8894]'>
                        {(halamanAktif - 1) * ITEM_PER_HALAMAN + i + 1}
                      </td>
                      <td className='font-display p-3 text-base font-medium text-[#f3f1ec]'>
                        {f.judul}
                        {f.favorit && (
                          <span className='ml-2 rounded border border-[#4f3e22] bg-[#2a2114] px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#e6be74]'>
                            Favorit
                          </span>
                        )}
                      </td>
                      <td className='p-3 text-[#b6bec8]'>{f.sutradara}</td>
                      <td className='p-3 text-[#8b95a1]'>{f.tahun}</td>
                      <td className='p-3'>
                        <span className='rounded border border-[#2a333d] bg-[#1a2027] px-2 py-0.5 text-xs text-[#b6bec8]'>
                          {f.genre}
                        </span>
                      </td>
                      <td className='p-3'>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                            f.status === 'WATCHLIST'
                              ? 'border-[#273f54] bg-[#162430] text-[#8bc5e8]'
                              : 'border-[#264234] bg-[#15261e] text-[#7dd3a8]'
                          }`}>
                          {f.status === 'WATCHLIST' ? 'Watchlist' : 'Ditonton'}
                        </span>
                      </td>
                      <td className='p-3 font-medium text-[#d4a95a]'>
                        {f.status === 'WATCHLIST'
                          ? '—'
                          : `${formatBintang(f.rating)} (${f.rating})`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalHalaman > 1 && (
            <div className='flex items-center justify-between pt-2 text-sm'>
              <span className='text-xs text-[#8b95a1]'>
                Halaman {halamanAktif} dari {totalHalaman} ({hasilFilter.length}{' '}
                film)
              </span>
              <div className='flex gap-2'>
                <button
                  type='button'
                  disabled={halamanAktif === 1}
                  onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                  className='rounded-md border border-[#2a333d] bg-[#161b20] px-3.5 py-1.5 text-xs font-medium text-[#e8e4dc] transition hover:border-[#c8a26a] disabled:opacity-40'>
                  Sebelumnya
                </button>
                <button
                  type='button'
                  disabled={halamanAktif === totalHalaman}
                  onClick={() =>
                    setHalaman((p) => Math.min(totalHalaman, p + 1))
                  }
                  className='rounded-md border border-[#2a333d] bg-[#161b20] px-3.5 py-1.5 text-xs font-medium text-[#e8e4dc] transition hover:border-[#c8a26a] disabled:opacity-40'>
                  Berikutnya
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
