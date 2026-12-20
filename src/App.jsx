/** @format */

import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import DetailFilmModal from './components/DetailFilmModal';
import DiaryEntryModal from './components/DiaryEntryModal';
import Dashboard from './pages/Dashboard';
import { FILM_AWAL } from './data/filmAwal';
import {
  createFilmApi,
  deleteFilmApi,
  fetchSemuaFilm,
  updateFilmApi,
} from './services/filmApi';
import {
  createDiaryApi,
  deleteDiaryApi,
  fetchSemuaDiary,
  updateDiaryApi,
} from './services/diaryApi';

const DaftarFilm = lazy(() => import('./pages/DaftarFilm'));
const Diary = lazy(() => import('./pages/Diary'));
const RekomendasiAi = lazy(() => import('./pages/RekomendasiAi'));
const TambahFilm = lazy(() => import('./pages/TambahFilm'));

const AUTH_STORAGE_KEY = 'cinelist_auth_token';

function buildFallbackDiary(films) {
  return films
    .filter((f) => (f.status || 'WATCHED') === 'WATCHED')
    .map((f) => ({
      id: f.id * 100,
      filmId: f.id,
      tanggalTonton: f.tanggalTonton || new Date().toISOString(),
      rating: f.rating,
      ulasan: f.ulasan,
      rewatch: false,
      film: f,
    }));
}

function attachFallbackEntries(films, entries) {
  return films.map((f) => ({
    ...f,
    diaryEntries: entries.filter((e) => e.filmId === f.id),
  }));
}

const INITIAL_DIARY = buildFallbackDiary(FILM_AWAL);
const INITIAL_FILMS = attachFallbackEntries(FILM_AWAL, INITIAL_DIARY);

export default function App() {
  const [daftarFilm, setDaftarFilm] = useState(INITIAL_FILMS);
  const [diaryEntries, setDiaryEntries] = useState(INITIAL_DIARY);
  const [dbTerhubung, setDbTerhubung] = useState(false);
  const [authToken, setAuthTokenState] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [selectedFilmId, setSelectedFilmId] = useState(null);
  const [selectedDiaryId, setSelectedDiaryId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((pesan, type = 'info') => {
    setToast({ pesan, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const setAuthToken = useCallback((nextToken) => {
    setAuthTokenState(nextToken);
    try {
      if (nextToken) {
        sessionStorage.setItem(AUTH_STORAGE_KEY, nextToken);
      } else {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshAllFromApi = useCallback(async () => {
    const [films, entries] = await Promise.all([
      fetchSemuaFilm(),
      fetchSemuaDiary(),
    ]);
    if (Array.isArray(films)) setDaftarFilm(films);
    if (Array.isArray(entries)) setDiaryEntries(entries);
    setDbTerhubung(true);
  }, []);

  useEffect(() => {
    let aktif = true;
    Promise.all([fetchSemuaFilm(), fetchSemuaDiary()])
      .then(([films, entries]) => {
        if (!aktif) return;
        if (Array.isArray(films)) setDaftarFilm(films);
        if (Array.isArray(entries)) setDiaryEntries(entries);
        setDbTerhubung(true);
      })
      .catch(() => {
        if (aktif) setDbTerhubung(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  const jumlahFavorit = useMemo(
    () => daftarFilm.filter((f) => Boolean(f.favorit)).length,
    [daftarFilm],
  );

  const selectedFilm = useMemo(
    () => daftarFilm.find((f) => f.id === selectedFilmId) || null,
    [daftarFilm, selectedFilmId],
  );

  const selectedDiaryEntry = useMemo(
    () => diaryEntries.find((e) => e.id === selectedDiaryId) || null,
    [diaryEntries, selectedDiaryId],
  );

  const handleSelectFilm = useCallback((film) => {
    setSelectedDiaryId(null);
    setSelectedFilmId(film?.id ?? null);
  }, []);

  const handleSelectDiaryEntry = useCallback((entry) => {
    setSelectedFilmId(null);
    setSelectedDiaryId(entry?.id ?? null);
  }, []);

  const handleSwitchToFilmFromDiary = useCallback((filmId) => {
    setSelectedDiaryId(null);
    setSelectedFilmId(filmId);
  }, []);

  const handleSwitchToDiaryFromFilm = useCallback((entryId) => {
    setSelectedFilmId(null);
    setSelectedDiaryId(entryId);
  }, []);

  const tambahFilm = useCallback(
    async (filmBaru) => {
      if (dbTerhubung) {
        try {
          const tersimpan = await createFilmApi(filmBaru);
          await refreshAllFromApi();
          showToast(
            tersimpan.status === 'WATCHLIST'
              ? `"${tersimpan.judul}" ditambahkan ke Watchlist.`
              : `"${tersimpan.judul}" dicatat ke Diary.`,
          );
          return tersimpan;
        } catch (err) {
          showToast(err?.message || 'Gagal menyimpan film ke server.', 'error');
          throw err;
        }
      }

      const id = Date.now();
      const lokalFilm = { id, ...filmBaru, diaryEntries: [] };
      if ((filmBaru.status || 'WATCHED') === 'WATCHED') {
        const entriBaru = {
          id: id + 1,
          filmId: id,
          tanggalTonton: filmBaru.tanggalTonton || new Date().toISOString(),
          rating: filmBaru.rating || 0,
          ulasan: filmBaru.ulasan || null,
          rewatch: Boolean(filmBaru.rewatch),
          film: lokalFilm,
        };
        lokalFilm.diaryEntries = [entriBaru];
        setDiaryEntries((prev) => [entriBaru, ...prev]);
      }
      setDaftarFilm((prev) => [lokalFilm, ...prev]);
      showToast(`"${lokalFilm.judul}" disimpan.`);
      return lokalFilm;
    },
    [dbTerhubung, refreshAllFromApi, showToast],
  );

  const updateFilm = useCallback(
    async (id, perubahan) => {
      if (dbTerhubung) {
        try {
          const terupdate = await updateFilmApi(id, perubahan);
          await refreshAllFromApi();
          showToast(`Perubahan pada "${terupdate.judul}" disimpan.`);
          return terupdate;
        } catch (err) {
          showToast(err?.message || 'Gagal memperbarui film.', 'error');
          throw err;
        }
      }

      setDaftarFilm((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...perubahan } : f)),
      );
      showToast('Perubahan disimpan.');
      return null;
    },
    [dbTerhubung, refreshAllFromApi, showToast],
  );

  const hapusFilm = useCallback(
    async (id) => {
      const target = daftarFilm.find((f) => f.id === id);
      if (dbTerhubung) {
        try {
          await deleteFilmApi(id);
          await refreshAllFromApi();
        } catch (err) {
          showToast(err?.message || 'Gagal menghapus film.', 'error');
          throw err;
        }
      } else {
        setDaftarFilm((prev) => prev.filter((f) => f.id !== id));
        setDiaryEntries((prev) => prev.filter((e) => e.filmId !== id));
      }
      showToast(
        target ? `"${target.judul}" dihapus dari arsip.` : 'Film dihapus.',
      );
    },
    [daftarFilm, dbTerhubung, refreshAllFromApi, showToast],
  );

  const tambahDiaryEntry = useCallback(
    async (payload) => {
      if (dbTerhubung) {
        const created = await createDiaryApi(payload);
        await refreshAllFromApi();
        showToast(
          created?.film?.judul
            ? `Tontonan "${created.film.judul}" dicatat di Diary.`
            : 'Catatan tontonan ditambahkan ke Diary.',
        );
        return created;
      }

      const film = daftarFilm.find((f) => f.id === payload.filmId);
      const entriLokal = {
        id: Date.now(),
        filmId: payload.filmId,
        tanggalTonton: payload.tanggalTonton || new Date().toISOString(),
        rating: payload.rating || 0,
        ulasan: payload.ulasan || null,
        rewatch: Boolean(payload.rewatch),
        film,
      };
      setDiaryEntries((prev) => [entriLokal, ...prev]);
      setDaftarFilm((prev) =>
        prev.map((f) =>
          f.id === payload.filmId
            ? {
                ...f,
                status: 'WATCHED',
                rating: entriLokal.rating,
                tanggalTonton: entriLokal.tanggalTonton,
                ulasan: entriLokal.ulasan,
                diaryEntries: [entriLokal, ...(f.diaryEntries || [])],
              }
            : f,
        ),
      );
      showToast('Tontonan dicatat ke Diary.');
      return entriLokal;
    },
    [daftarFilm, dbTerhubung, refreshAllFromApi, showToast],
  );

  const updateDiaryEntry = useCallback(
    async (entryId, payload) => {
      if (dbTerhubung) {
        const updated = await updateDiaryApi(entryId, payload);
        await refreshAllFromApi();
        showToast('Catatan diary diperbarui.');
        return updated;
      }

      setDiaryEntries((prev) =>
        prev.map((e) => (e.id === entryId ? { ...e, ...payload } : e)),
      );
      showToast('Catatan diary diperbarui.');
      return null;
    },
    [dbTerhubung, refreshAllFromApi, showToast],
  );

  const hapusDiaryEntry = useCallback(
    async (entryId) => {
      const target = diaryEntries.find((e) => e.id === entryId);
      const sisaEntriFilm = target
        ? diaryEntries.filter(
            (e) => e.filmId === target.filmId && e.id !== entryId,
          ).length
        : 1;

      if (dbTerhubung) {
        try {
          await deleteDiaryApi(entryId);
          await refreshAllFromApi();
        } catch (err) {
          showToast(err?.message || 'Gagal menghapus entri diary.', 'error');
          throw err;
        }
      } else {
        setDiaryEntries((prev) => prev.filter((e) => e.id !== entryId));
        if (target && sisaEntriFilm === 0) {
          setDaftarFilm((prev) =>
            prev.map((f) =>
              f.id === target.filmId
                ? {
                    ...f,
                    status: 'WATCHLIST',
                    favorit: false,
                    rating: 0,
                    tanggalTonton: null,
                    ulasan: null,
                    diaryEntries: [],
                  }
                : f,
            ),
          );
        }
      }
      showToast(
        sisaEntriFilm === 0
          ? 'Entri diary terakhir dihapus — film dikembalikan ke Watchlist.'
          : 'Entri diary dihapus (film tetap ada di katalog).',
      );
    },
    [dbTerhubung, diaryEntries, refreshAllFromApi, showToast],
  );

  return (
    <div className='min-h-screen bg-[#0f1215] text-[#e8e4dc]'>
      <Navbar dbTerhubung={dbTerhubung} />
      <main className='mx-auto max-w-6xl px-4 py-8'>
        <Suspense
          fallback={
            <p className='p-6 text-center text-sm text-[#8b95a1]'>
              Memuat halaman...
            </p>
          }>
          <Routes>
            <Route
              path='/'
              element={
                <Dashboard
                  daftarFilm={daftarFilm}
                  onSelectFilm={handleSelectFilm}
                />
              }
            />
            <Route
              path='/film'
              element={
                <DaftarFilm
                  daftarFilm={daftarFilm}
                  onSelectFilm={handleSelectFilm}
                />
              }
            />
            <Route
              path='/diary'
              element={
                <Diary
                  diaryEntries={diaryEntries}
                  onSelectDiaryEntry={handleSelectDiaryEntry}
                />
              }
            />
            <Route
              path='/rekomendasi'
              element={
                <RekomendasiAi
                  authToken={authToken}
                  onSetAuthToken={setAuthToken}
                  onTambahWatchlist={tambahFilm}
                  daftarFilm={daftarFilm}
                />
              }
            />
            <Route
              path='/tambah'
              element={
                <TambahFilm
                  onTambah={tambahFilm}
                  authToken={authToken}
                  onSetAuthToken={setAuthToken}
                  jumlahFavorit={jumlahFavorit}
                  daftarFilm={daftarFilm}
                />
              }
            />
          </Routes>
        </Suspense>
      </main>

      {selectedFilm && (
        <DetailFilmModal
          film={selectedFilm}
          jumlahFavorit={jumlahFavorit}
          onClose={() => setSelectedFilmId(null)}
          onUpdate={updateFilm}
          onDelete={hapusFilm}
          onCreateDiaryEntry={tambahDiaryEntry}
          onOpenDiaryEntry={handleSwitchToDiaryFromFilm}
        />
      )}

      {selectedDiaryEntry && (
        <DiaryEntryModal
          entry={selectedDiaryEntry}
          onClose={() => setSelectedDiaryId(null)}
          onUpdateEntry={updateDiaryEntry}
          onDeleteEntry={hapusDiaryEntry}
          onOpenFilmDetail={handleSwitchToFilmFromDiary}
        />
      )}

      {toast && (
        <div
          role='status'
          className={`fixed bottom-5 right-5 z-50 rounded-md border px-4 py-2.5 text-xs font-medium shadow-xl ${
            toast.type === 'error'
              ? 'border-[#542a2a] bg-[#241414] text-[#f0a8a8]'
              : 'border-[#3a4450] bg-[#1b222a] text-[#f3f1ec]'
          }`}>
          {toast.pesan}
        </div>
      )}
    </div>
  );
}
