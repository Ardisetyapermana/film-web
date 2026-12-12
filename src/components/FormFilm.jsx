/** @format */

import { useState } from 'react';
import { validasiFilm } from '../utils/filmUtils';

const input =
  'w-full rounded border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-red-500';

export default function FormFilm({ onTambah }) {
  const [judul, setJudul] = useState('');
  const [sutradara, setSutradara] = useState('');
  const [tahun, setTahun] = useState('');
  const [genre, setGenre] = useState('');
  const [rating, setRating] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const hasil = validasiFilm({ judul, sutradara, tahun, genre, rating });
    if (!hasil.valid) {
      setErrors(hasil.errors);
      return;
    }

    setErrors({});
    onTambah({
      judul: judul.trim(),
      sutradara: sutradara.trim(),
      tahun: Number(tahun),
      genre: genre.trim(),
      rating: Number(rating),
    });
    setJudul('');
    setSutradara('');
    setTahun('');
    setGenre('');
    setRating('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='grid gap-4 rounded-lg bg-white p-4 shadow md:grid-cols-2'>
      <div>
        <input
          className={input}
          value={judul}
          onChange={(e) => setJudul(e.target.value)}
          placeholder='Judul film'
        />
        {errors.judul && (
          <p className='mt-1 text-xs text-red-600'>{errors.judul}</p>
        )}
      </div>

      <div>
        <input
          className={input}
          value={sutradara}
          onChange={(e) => setSutradara(e.target.value)}
          placeholder='Sutradara'
        />
        {errors.sutradara && (
          <p className='mt-1 text-xs text-red-600'>{errors.sutradara}</p>
        )}
      </div>

      <div>
        <input
          className={input}
          type='number'
          value={tahun}
          onChange={(e) => setTahun(e.target.value)}
          placeholder='Tahun (1888-2030)'
        />
        {errors.tahun && (
          <p className='mt-1 text-xs text-red-600'>{errors.tahun}</p>
        )}
      </div>

      <div>
        <input
          className={input}
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          placeholder='Genre'
        />
        {errors.genre && (
          <p className='mt-1 text-xs text-red-600'>{errors.genre}</p>
        )}
      </div>

      <div>
        <input
          className={input}
          type='number'
          step='0.1'
          min='0'
          max='10'
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          placeholder='Rating (0-10)'
        />
        {errors.rating && (
          <p className='mt-1 text-xs text-red-600'>{errors.rating}</p>
        )}
      </div>

      <button
        type='submit'
        className='rounded bg-red-600 p-2 font-semibold text-white hover:bg-red-700 md:col-span-2'>
        Tambah
      </button>
    </form>
  );
}
