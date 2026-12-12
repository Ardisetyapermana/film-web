/** @format */

import { useCallback, useMemo, useState } from 'react';
import { filterFilm } from '../utils/filmUtils';
import { useDebounce } from '../hooks/useDebounce';

const ITEM_PER_HALAMAN = 6;

export default function DaftarFilm({ daftarFilm }) {
  const [kataKunci, setKataKunci] = useState('');
  const [genreDipilih, setGenreDipilih] = useState('Semua');
  const [halaman, setHalaman] = useState(1);

  const kataKunciDebounced = useDebounce(kataKunci, 300);

  const daftarGenre = useMemo(
    () => ['Semua', ...new Set(daftarFilm.map((film) => film.genre))],
    [daftarFilm],
  );

  const hasilFilter = useMemo(
    () => filterFilm(daftarFilm, kataKunciDebounced, genreDipilih),
    [daftarFilm, kataKunciDebounced, genreDipilih],
  );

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

  return (
    <div>
      <h1 className='mb-4 text-2xl font-bold'>Daftar Film</h1>

      <div className='mb-4 flex flex-col gap-3 sm:flex-row'>
        <input
          type='text'
          value={kataKunci}
          onChange={handleUbahCari}
          placeholder='Cari judul atau sutradara...'
          className='flex-1 rounded border border-gray-300 bg-white p-2 focus:outline-none focus:ring-2 focus:ring-red-500'
        />
        <select
          value={genreDipilih}
          onChange={handleUbahGenre}
          aria-label='Filter genre'
          className='rounded border border-gray-300 bg-white p-2 focus:outline-none focus:ring-2 focus:ring-red-500'>
          {daftarGenre.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>

      {hasilFilter.length === 0 ? (
        <p className='rounded-lg bg-white p-4 text-gray-600 shadow'>
          Belum ada data film yang cocok
        </p>
      ) : (
        <>
          <div className='overflow-x-auto rounded-lg bg-white shadow'>
            <table className='w-full text-left text-sm'>
              <thead className='bg-gray-900 text-white'>
                <tr>
                  <th className='p-3'>No</th>
                  <th className='p-3'>Judul</th>
                  <th className='p-3'>Sutradara</th>
                  <th className='p-3'>Tahun</th>
                  <th className='p-3'>Genre</th>
                  <th className='p-3'>Rating</th>
                </tr>
              </thead>
              <tbody>
                {dataHalaman.map((f, i) => (
                  <tr key={f.id} className='border-t'>
                    <td className='p-3'>
                      {(halamanAktif - 1) * ITEM_PER_HALAMAN + i + 1}
                    </td>
                    <td className='p-3 font-medium'>{f.judul}</td>
                    <td className='p-3'>{f.sutradara}</td>
                    <td className='p-3'>{f.tahun}</td>
                    <td className='p-3'>{f.genre}</td>
                    <td className='p-3'>⭐ {f.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalHalaman > 1 && (
            <div className='mt-4 flex items-center justify-between text-sm'>
              <span className='text-gray-600'>
                Halaman {halamanAktif} dari {totalHalaman} ({hasilFilter.length}{' '}
                film)
              </span>
              <div className='flex gap-2'>
                <button
                  type='button'
                  disabled={halamanAktif === 1}
                  onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                  className='rounded border bg-white px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40'>
                  Sebelumnya
                </button>
                <button
                  type='button'
                  disabled={halamanAktif === totalHalaman}
                  onClick={() =>
                    setHalaman((p) => Math.min(totalHalaman, p + 1))
                  }
                  className='rounded border bg-white px-3 py-1.5 font-medium hover:bg-gray-50 disabled:opacity-40'>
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
