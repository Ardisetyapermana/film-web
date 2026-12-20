/** @format */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { formatBintang, kelompokkanDiaryPerBulan } from '../utils/filmUtils';

function parseDateParts(tgl) {
  const d = tgl ? new Date(tgl) : null;
  if (!d || Number.isNaN(d.getTime())) {
    return { bulan: '—', hari: '—', tahun: '' };
  }
  return {
    bulan: d.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase(),
    hari: String(d.getDate()).padStart(2, '0'),
    tahun: String(d.getFullYear()),
  };
}

export default function Diary({ diaryEntries = [], onSelectDiaryEntry }) {
  const grupPerBulan = useMemo(
    () => kelompokkanDiaryPerBulan(diaryEntries),
    [diaryEntries],
  );

  return (
    <div className='space-y-7'>
      <div className='flex flex-wrap items-end justify-between gap-4 border-b border-[#222932] pb-5'>
        <div>
          <p className='text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c8a26a]'>
            Catatan Kronologis
          </p>
          <h1 className='font-display mt-1 text-3xl font-medium tracking-tight text-[#f3f1ec]'>
            Diary Tontonan ({diaryEntries.length})
          </h1>
          <p className='mt-1 text-xs text-[#8e98a4]'>
            Setiap baris adalah satu sesi menonton (termasuk nonton ulang).
            Pilih entri untuk menyunting tanggal, rating, atau ulasan tontonan
            itu.
          </p>
        </div>
        <Link
          to='/tambah'
          className='rounded-md bg-[#ede8dc] px-4 py-2 text-xs font-semibold text-[#111519] transition hover:bg-white'>
          + Catat Film
        </Link>
      </div>

      {grupPerBulan.length === 0 ? (
        <p className='rounded-lg border border-[#222932] bg-[#151a1f] p-8 text-center text-sm text-[#8b95a1]'>
          Diary masih kosong. Catat film pertamamu lewat tombol + Catat Film.
        </p>
      ) : (
        <div className='space-y-8'>
          {grupPerBulan.map((grup) => (
            <section key={grup.key} className='space-y-3'>
              <div className='flex items-baseline justify-between border-b border-[#202730] pb-2'>
                <h2 className='text-xs font-semibold uppercase tracking-[0.2em] text-[#c8a26a]'>
                  {grup.label}
                </h2>
                <span className='text-[11px] text-[#7e8894]'>
                  {grup.items.length} catatan
                </span>
              </div>

              <div className='divide-y divide-[#202730] overflow-hidden rounded-lg border border-[#222932] bg-[#151a1f]'>
                {grup.items.map((entry) => {
                  const film = entry.film;
                  const { bulan, hari, tahun } = parseDateParts(
                    entry.tanggalTonton,
                  );

                  return (
                    <div
                      key={entry.id}
                      onClick={() => onSelectDiaryEntry?.(entry)}
                      role='button'
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectDiaryEntry?.(entry);
                        }
                      }}
                      className='flex cursor-pointer flex-col gap-3.5 p-4 transition hover:bg-[#1b2128] sm:flex-row sm:items-center'>
                      {/* Tanggal + Poster Mini */}
                      <div className='flex shrink-0 items-center gap-3'>
                        <div className='flex h-14 w-14 flex-col items-center justify-center rounded-md border border-[#2a333d] bg-[#101418] text-center'>
                          <span className='text-[10px] font-semibold tracking-widest text-[#c8a26a]'>
                            {bulan}
                          </span>
                          <span className='font-display text-xl font-medium leading-tight text-[#f3f1ec]'>
                            {hari}
                          </span>
                          {tahun && (
                            <span className='text-[9px] text-[#6d7784]'>
                              {tahun}
                            </span>
                          )}
                        </div>

                        {film?.posterUrl && (
                          <img
                            src={film.posterUrl}
                            alt={`Poster ${film.judul}`}
                            loading='lazy'
                            className='h-14 w-10 shrink-0 rounded border border-[#2a333d] object-cover'
                          />
                        )}
                      </div>

                      {/* Info film + ulasan entri */}
                      <div className='min-w-0 flex-1'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <h3 className='font-display text-xl font-medium text-[#f3f1ec]'>
                            {film?.judul || 'Tanpa Judul'}
                          </h3>
                          {film?.tahun && (
                            <span className='text-xs text-[#7e8894]'>
                              ({film.tahun})
                            </span>
                          )}
                          {film?.genre && (
                            <span className='rounded border border-[#2a333d] bg-[#1a2027] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#b6bec8]'>
                              {film.genre}
                            </span>
                          )}
                          {entry.rewatch && (
                            <span className='rounded border border-[#273f54] bg-[#162430] px-2 py-0.5 text-[10px] font-medium text-[#8bc5e8]'>
                              Nonton ulang
                            </span>
                          )}
                        </div>
                        {film?.sutradara && (
                          <p className='text-xs text-[#8b95a1]'>
                            Sutradara: {film.sutradara}
                          </p>
                        )}
                        {entry.ulasan && (
                          <p className='font-display mt-1.5 line-clamp-2 text-[15px] italic leading-relaxed text-[#c9c4ba]'>
                            &ldquo;{entry.ulasan}&rdquo;
                          </p>
                        )}
                      </div>

                      {/* Rating entri */}
                      <div className='shrink-0 text-left sm:text-right'>
                        <p className='text-sm font-medium text-[#d4a95a]'>
                          {Number(entry.rating) > 0
                            ? formatBintang(entry.rating)
                            : '—'}
                        </p>
                        <p className='text-xs text-[#7e8894]'>
                          {Number(entry.rating) > 0
                            ? `${entry.rating} / 10`
                            : 'Tanpa rating'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
