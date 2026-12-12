/** @format */

import { lazy, Suspense, useCallback, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import { FILM_AWAL } from './data/filmAwal';

const DaftarFilm = lazy(() => import('./pages/DaftarFilm'));
const TambahFilm = lazy(() => import('./pages/TambahFilm'));

export default function App() {
  const [daftarFilm, setDaftarFilm] = useState(FILM_AWAL);

  const tambahFilm = useCallback((filmBaru) => {
    setDaftarFilm((prev) => [...prev, { id: Date.now(), ...filmBaru }]);
  }, []);

  return (
    <div className='min-h-screen bg-gray-100'>
      <Navbar />
      <main className='mx-auto max-w-6xl p-4'>
        <Suspense
          fallback={
            <p className='p-4 text-center text-sm text-gray-500'>
              Memuat halaman...
            </p>
          }>
          <Routes>
            <Route
              path='/'
              element={<Dashboard daftarFilm={daftarFilm} />}
            />
            <Route
              path='/film'
              element={<DaftarFilm daftarFilm={daftarFilm} />}
            />
            <Route
              path='/tambah'
              element={<TambahFilm onTambah={tambahFilm} />}
            />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
