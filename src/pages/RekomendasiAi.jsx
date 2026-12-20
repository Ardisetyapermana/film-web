/** @format */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { loginAkun, rekomendasiFilmDenganAi } from '../services/aiApi';

const inputCls =
  'w-full rounded-md border border-[#2a333d] bg-[#101418] px-3 py-2 text-sm text-[#f3f1ec] placeholder-[#68727f] focus:border-[#c8a26a] focus:outline-none';

const BANK_CONTOH_TEMA = [
  'film horor dengan adanya boneka',
  'sci-fi tentang perjalanan waktu dan paradoks',
  'thriller psikologis Korea dengan plot twist',
  'film animasi hangat bertema keluarga seperti Ghibli',
  'film yang bikin merasa kesepian di kota besar saat malam hari',
  'film dengan tema parkour dan kejar-kejaran di kota',
  'film yang tenang di permukaan tapi perlahan bikin gelisah',
  'film tentang kenyataan yang ternyata palsu atau hasil rekayasa',
  'film dengan suasana hujan, lampu neon malam, dan nuansa melankolis',
  'film yang latarnya cuma di satu ruangan sempit tapi tegang terus',
  'film tentang ambisi berlebihan yang menghancurkan diri sendiri',
  'film tentang dua orang asing yang bertemu singkat lalu saling mengubah hidup',
  'film tentang manusia yang terdampar sendirian dan harus bertahan hidup',
  'film tentang rindu pada masa lalu yang tidak bisa diulang',
  'film pencurian bank atau heist yang cerdas penuh strategi',
  'film misteri detektif dengan kasus pembunuhan di tempat terisolasi',
  'film yang terasa seperti pelukan hangat saat sedang lelah',
  'film biografi musisi atau seniman yang penuh perjuangan',
  'film distopia masa depan tentang pengawasan dan kebebasan',
  'film horor Indonesia dengan nuansa mistis pedesaan',
];

function pilihTemaAcak(sebelumnya = [], jumlah = 4) {
  const kandidat = BANK_CONTOH_TEMA.filter((t) => !sebelumnya.includes(t));
  const sumber = kandidat.length >= jumlah ? [...kandidat] : [...BANK_CONTOH_TEMA];
  for (let i = sumber.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [sumber[i], sumber[j]] = [sumber[j], sumber[i]];
  }
  return sumber.slice(0, jumlah);
}

export default function RekomendasiAi({
  authToken,
  onSetAuthToken,
  onTambahWatchlist,
  daftarFilm,
}) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('cinelist123');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [preferensi, setPreferensi] = useState('');
  const [contohTema, setContohTema] = useState(() =>
    BANK_CONTOH_TEMA.slice(0, 4),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasil, setHasil] = useState(null);
  const [ditambahkan, setDitambahkan] = useState({});

  const judulDiKoleksi = new Set(
    daftarFilm.map((f) => f.judul.trim().toLowerCase()),
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await loginAkun(username, password);
      onSetAuthToken(res.accessToken);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleMintaRekomendasi = async (e) => {
    e.preventDefault();
    setError('');
    setHasil(null);
    setLoading(true);
    try {
      const res = await rekomendasiFilmDenganAi(preferensi, authToken);
      setHasil(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSimpanKeWatchlist = async (item) => {
    const key = item.judul.toLowerCase();
    setDitambahkan((prev) => ({ ...prev, [key]: 'loading' }));
    try {
      await onTambahWatchlist({
        judul: item.judul,
        sutradara: item.sutradara,
        tahun: item.tahun,
        genre: item.genre,
        rating: 0,
        status: 'WATCHLIST',
        ulasan: `Rekomendasi Kurator: ${item.alasan}`,
        posterUrl: item.posterUrl || null,
        favorit: false,
      });
      setDitambahkan((prev) => ({ ...prev, [key]: 'done' }));
    } catch {
      setDitambahkan((prev) => ({ ...prev, [key]: 'error' }));
    }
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
          Kurator Film · Human-in-the-Loop
        </p>
        <h1 className='font-display mt-1 text-3xl font-medium tracking-tight text-[#f3f1ec]'>
          Rekomendasi Tontonan Personal
        </h1>
        <p className='mt-1.5 max-w-2xl text-xs leading-relaxed text-[#8e98a4]'>
          Kurator membaca film favorit dan rating tertinggimu di CineList lalu
          menyusun empat pilihan baru. Tidak ada film yang masuk otomatis — kamu
          sendiri yang memilih mana yang ingin disimpan ke Watchlist.
        </p>
      </div>

      {/* Panel Auth + Preferensi */}
      <section className='rounded-lg border border-[#222932] bg-[#151a1f] p-5'>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
          <span className='text-sm font-semibold text-[#f3f1ec]'>
            Suasana atau Tema yang Dicari (Opsional)
          </span>
          {authToken ? (
            <div className='flex items-center gap-2'>
              <span className='rounded-full border border-[#264234] bg-[#15261e] px-2.5 py-0.5 text-[11px] font-medium text-[#7dd3a8]'>
                Sesi Aktif
              </span>
              <button
                type='button'
                onClick={() => onSetAuthToken('')}
                className='rounded-md border border-[#2e3742] px-2.5 py-1 text-xs text-[#9ca6b2] hover:border-[#c8a26a] hover:text-white'>
                Keluar
              </button>
            </div>
          ) : (
            <span className='rounded-full border border-[#4a3a20] bg-[#211b12] px-2.5 py-0.5 text-[11px] font-medium text-[#e6be74]'>
              Perlu Login (Auth Guard)
            </span>
          )}
        </div>

        {!authToken && (
          <form
            onSubmit={handleLogin}
            className='mb-4 flex flex-wrap items-end gap-2.5 rounded-md border border-[#222932] bg-[#101418] p-3.5'>
            <div className='min-w-[140px] flex-1'>
              <label className='mb-1 block text-xs text-[#8b95a1]'>
                Username
              </label>
              <input
                type='text'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className='min-w-[140px] flex-1'>
              <label className='mb-1 block text-xs text-[#8b95a1]'>
                Password
              </label>
              <input
                type='password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            <button
              type='submit'
              disabled={authLoading}
              className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] transition hover:bg-white disabled:opacity-50'>
              {authLoading ? 'Masuk...' : 'Login untuk Kurator'}
            </button>
            {authError && (
              <p className='w-full text-xs text-[#e08b8b]'>{authError}</p>
            )}
          </form>
        )}

        <form onSubmit={handleMintaRekomendasi} className='space-y-3'>
          <input
            type='text'
            value={preferensi}
            onChange={(e) => setPreferensi(e.target.value)}
            placeholder='Contoh: film horor dengan adanya boneka, sci-fi perjalanan waktu, atau kosongkan untuk rekomendasi sesuai koleksi...'
            className={inputCls}
          />
          <div className='flex flex-wrap items-center gap-1.5'>
            <span className='mr-1 text-[11px] text-[#7e8894]'>
              Coba tema:
            </span>
            {contohTema.map((contoh) => (
              <button
                key={contoh}
                type='button'
                onClick={() => setPreferensi(contoh)}
                className='rounded-full border border-[#2a333d] bg-[#101418] px-2.5 py-0.5 text-[11px] text-[#9ca6b2] transition hover:border-[#c8a26a] hover:text-[#f3f1ec]'>
                {contoh}
              </button>
            ))}
            <button
              type='button'
              onClick={() => setContohTema((prev) => pilihTemaAcak(prev, 4))}
              className='ml-1 rounded-full border border-[#3a4450] bg-[#1a2027] px-2.5 py-0.5 text-[11px] font-medium text-[#e6be74] transition hover:border-[#c8a26a] hover:bg-[#222a33]'>
              Tema lain
            </button>
          </div>
          <button
            type='submit'
            disabled={loading || !authToken}
            className='rounded-md bg-[#ede8dc] px-5 py-2 text-xs font-semibold text-[#111519] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40'>
            {loading ? 'Mencari & memverifikasi TMDB...' : 'Cari Rekomendasi Film'}
          </button>
        </form>

        {error && (
          <div
            role='alert'
            className='mt-4 rounded-md border border-[#542a2a] bg-[#241414] p-3 text-xs text-[#f0a8a8]'>
            <strong>Gagal memuat rekomendasi: </strong>
            {error}
          </div>
        )}
      </section>

      {/* Hasil Kartu Rekomendasi */}
      {hasil && (
        <section className='space-y-4'>
          <div className='flex flex-wrap items-baseline justify-between gap-2 border-b border-[#222932] pb-2'>
            <h2 className='text-xs font-semibold uppercase tracking-[0.2em] text-[#c8a26a]'>
              Pilihan Kurator ({hasil.provider} · {hasil.model})
            </h2>
            <div className='flex items-center gap-3'>
              <span className='text-xs text-[#7e8894]'>
                Pilih tombol di bawah kartu untuk memasukkan ke Watchlist
              </span>
              {Object.values(ditambahkan).includes('done') && (
                <Link
                  to='/film?status=WATCHLIST'
                  className='text-xs font-semibold text-[#8bc5e8] hover:text-white'>
                  Buka Watchlist →
                </Link>
              )}
            </div>
          </div>

          {hasil.peringatan && (
            <div className='rounded-md border border-[#4a3a20] bg-[#211b12] p-3 text-xs text-[#ebd29d]'>
              {hasil.peringatan}
            </div>
          )}

          <div className='grid gap-4 md:grid-cols-2'>
            {hasil.rekomendasi.map((item) => {
              const key = item.judul.toLowerCase();
              const sudahAda =
                judulDiKoleksi.has(key) || ditambahkan[key] === 'done';
              const sedangSimpan = ditambahkan[key] === 'loading';

              return (
                <article
                  key={item.judul}
                  className='flex flex-col justify-between rounded-lg border border-[#222932] bg-[#151a1f] p-5'>
                  <div className='flex gap-4'>
                    {item.posterUrl && (
                      <img
                        src={item.posterUrl}
                        alt={`Poster ${item.judul}`}
                        loading='lazy'
                        className='h-32 w-22 shrink-0 rounded-md border border-[#2a333d] object-cover'
                      />
                    )}
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center justify-between gap-2'>
                        <div className='flex flex-wrap items-center gap-1.5'>
                          <span className='rounded border border-[#2a333d] bg-[#1a2027] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#b6bec8]'>
                            {item.genre}
                          </span>
                          {item.ratingTmdb && (
                            <span className='rounded border border-[#4a3a20] bg-[#211b12] px-1.5 py-0.5 text-[10px] font-medium text-[#e6be74]'>
                              TMDB {item.ratingTmdb}
                            </span>
                          )}
                        </div>
                        <span className='text-xs text-[#7e8894]'>
                          {item.tahun}
                        </span>
                      </div>
                      <h3 className='font-display mt-2 text-2xl font-medium text-[#f3f1ec]'>
                        {item.judul}
                      </h3>
                      <p className='text-xs text-[#8b95a1]'>
                        Sutradara: {item.sutradara}
                      </p>
                      <p className='mt-2.5 text-sm leading-relaxed text-[#c5ccd4]'>
                        {item.alasan}
                      </p>
                    </div>
                  </div>

                  <div className='mt-5 border-t border-[#202730] pt-3.5'>
                    <button
                      type='button'
                      disabled={sudahAda || sedangSimpan}
                      onClick={() => handleSimpanKeWatchlist(item)}
                      className={`w-full rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                        sudahAda
                          ? 'border border-[#264234] bg-[#15261e] text-[#7dd3a8]'
                          : 'bg-[#ede8dc] text-[#111519] hover:bg-white'
                      }`}>
                      {sudahAda
                        ? 'Tersimpan di Watchlist / Koleksi'
                        : sedangSimpan
                          ? 'Menyimpan...'
                          : '+ Simpan ke Watchlist'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
