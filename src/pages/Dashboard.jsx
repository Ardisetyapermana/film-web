/** @format */

import { useCallback, useMemo, useState } from 'react';
import KartuFilm from '../components/KartuFilm';
import { hitungStatistikFilm } from '../utils/filmUtils';

const JUMLAH_PER_MUAT = 6;

export default function Dashboard({ daftarFilm }) {
  const [jumlahTampil, setJumlahTampil] = useState(JUMLAH_PER_MUAT);

  const { total, rataRating: rata, filmTerbaik: terbaik } = useMemo(
    () => hitungStatistikFilm(daftarFilm),
    [daftarFilm],
  );

  const filmDitampilkan = useMemo(
    () => daftarFilm.slice(0, jumlahTampil),
    [daftarFilm, jumlahTampil],
  );

  const masihAda = jumlahTampil < daftarFilm.length;

  const handleMuatLebihBanyak = useCallback(() => {
    setJumlahTampil((prev) => prev + JUMLAH_PER_MUAT);
  }, []);

  return (
    <div>
      <h1 className='mb-4 text-2xl font-bold'>Dashboard</h1>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
        <div className='rounded-lg bg-white p-4 shadow'>
          <p className='text-sm text-gray-500'>Total Film</p>
          <p className='text-3xl font-bold'>{total}</p>
        </div>
        <div className='rounded-lg bg-white p-4 shadow'>
          <p className='text-sm text-gray-500'>Rata-rata Rating</p>
          <p className='text-3xl font-bold'>{rata}</p>
        </div>
        <div className='rounded-lg bg-white p-4 shadow'>
          <p className='text-sm text-gray-500'>Rating Tertinggi</p>
          <p className='text-xl font-bold'>{terbaik ? terbaik.judul : '-'}</p>
        </div>
      </div>

      <div className='mb-3 mt-8 flex items-center justify-between'>
        <h2 className='text-xl font-semibold'>Film Terbaru</h2>
        <span className='text-sm text-gray-700'>
          Menampilkan {filmDitampilkan.length} dari {total} film
        </span>
      </div>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {filmDitampilkan.map((f) => (
          <KartuFilm key={f.id} {...f} />
        ))}
      </div>

      {masihAda && (
        <div className='mt-6 text-center'>
          <button
            type='button'
            onClick={handleMuatLebihBanyak}
            className='rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-red-800'>
            Muat Lebih Banyak ({daftarFilm.length - filmDitampilkan.length} tersisa)
          </button>
        </div>
      )}
    </div>
  );
}
