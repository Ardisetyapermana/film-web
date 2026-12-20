/** @format */

import { Link, useNavigate } from 'react-router-dom';
import FormFilm from '../components/FormFilm';

export default function TambahFilm({
  onTambah,
  authToken,
  onSetAuthToken,
  jumlahFavorit,
  daftarFilm,
}) {
  const navigate = useNavigate();

  const handleTambah = async (film) => {
    await onTambah(film);
    navigate(film.status === 'WATCHLIST' ? '/film?status=WATCHLIST' : '/diary');
  };

  return (
    <div className='space-y-6'>
      <div className='border-b border-[#222932] pb-5'>
        <Link
          to='/'
          className='inline-block text-xs font-medium text-[#8b95a1] transition hover:text-[#f3f1ec]'>
          ← Kembali ke Dashboard
        </Link>
        <p className='mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c8a26a]'>
          Log &amp; Review
        </p>
        <h1 className='font-display mt-1 text-3xl font-medium tracking-tight text-[#f3f1ec]'>
          Catat Film Baru
        </h1>
        <p className='mt-1 text-xs text-[#8e98a4]'>
          Tambahkan film ke diary tontonan atau simpan ke daftar watchlist.
          Poster diambil otomatis dari TMDB.
        </p>
      </div>
      <FormFilm
        onTambah={handleTambah}
        authToken={authToken}
        onSetAuthToken={onSetAuthToken}
        jumlahFavorit={jumlahFavorit}
        daftarFilm={daftarFilm}
      />
    </div>
  );
}
