/** @format */

import { memo, useState } from 'react';
import { formatBintang } from '../utils/filmUtils';

const GENRE_PALETTE = {
  'Sci-Fi': 'from-[#16202e] via-[#121822] to-[#0b0e13]',
  Thriller: 'from-[#26161b] via-[#181317] to-[#0d0c10]',
  Drama: 'from-[#261f16] via-[#181613] to-[#0d0d0c]',
  Action: 'from-[#281915] via-[#191413] to-[#0e0c0c]',
  Animation: 'from-[#142526] via-[#111a1d] to-[#0b1012]',
  Horror: 'from-[#221215] via-[#140e10] to-[#090809]',
  Romance: 'from-[#281820] via-[#191318] to-[#0e0c0f]',
  Comedy: 'from-[#17241d] via-[#121a16] to-[#0c100e]',
  Lainnya: 'from-[#1d2228] via-[#15191e] to-[#0d1014]',
};

function KartuFilm({
  id,
  judul,
  sutradara,
  tahun,
  genre,
  rating,
  status = 'WATCHED',
  favorit = false,
  posterUrl = null,
  ulasan = null,
  diaryEntries = [],
  onSelect,
}) {
  const [imgError, setImgError] = useState(false);
  const grad = GENRE_PALETTE[genre] || GENRE_PALETTE.Lainnya;
  const isWatchlist = status === 'WATCHLIST';
  const jumlahTonton = Array.isArray(diaryEntries) ? diaryEntries.length : 0;

  return (
    <article
      onClick={onSelect}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      className='group relative flex cursor-pointer flex-col overflow-hidden rounded-lg border border-[#242c35] bg-[#161b20] transition duration-200 hover:-translate-y-0.5 hover:border-[#c8a26a]/70'>
      {/* Poster rasio 2:3 */}
      <div className='relative aspect-[2/3] w-full overflow-hidden bg-[#101418]'>
        {posterUrl && !imgError ? (
          <>
            <img
              src={posterUrl}
              alt={`Poster ${judul}`}
              loading='lazy'
              onError={() => setImgError(true)}
              className='h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]'
            />
            {(favorit || isWatchlist) && (
              <div className='absolute left-2 top-2 flex gap-1'>
                {favorit && (
                  <span className='rounded bg-[#111519]/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#e6be74] ring-1 ring-[#c8a26a]/40 backdrop-blur-sm'>
                    Favorit
                  </span>
                )}
                {isWatchlist && (
                  <span className='rounded bg-[#111519]/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#8bc5e8] ring-1 ring-[#8bc5e8]/30 backdrop-blur-sm'>
                    Watchlist
                  </span>
                )}
              </div>
            )}
          </>
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between bg-gradient-to-b ${grad} p-4`}>
            <div className='flex items-start justify-between gap-2'>
              <div className='flex flex-wrap items-center gap-1'>
                {favorit && (
                  <span className='rounded border border-[#4f3e22] bg-[#2a2114] px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-[#e6be74]'>
                    Favorit
                  </span>
                )}
                {isWatchlist && (
                  <span className='rounded border border-[#273f54] bg-[#162430] px-1.5 py-0.5 text-[10px] font-medium tracking-wide text-[#8bc5e8]'>
                    Watchlist
                  </span>
                )}
                <span className='rounded border border-white/10 bg-black/25 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-[#b6bec8]'>
                  {genre}
                </span>
              </div>
              <span className='shrink-0 text-[11px] font-medium tracking-wider text-[#8e98a4]'>
                {tahun}
              </span>
            </div>

            <div className='my-auto py-3'>
              <p className='text-[10px] uppercase tracking-[0.18em] text-[#85909d]'>
                {sutradara}
              </p>
              <h3 className='font-display mt-1.5 line-clamp-3 text-2xl font-medium leading-[1.15] tracking-tight text-[#f3f1ec]'>
                {judul}
              </h3>
            </div>

            <div className='border-t border-white/10 pt-2.5 text-[11px] text-[#8e98a4]'>
              {ulasan ? (
                <p className='font-display line-clamp-2 italic leading-snug text-[#c5ccd4]'>
                  &ldquo;{ulasan}&rdquo;
                </p>
              ) : (
                <span className='text-[10px] uppercase tracking-widest text-[#68727f]'>
                  Arsip #{id}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer metadata */}
      <div className='flex flex-1 flex-col justify-between border-t border-[#202730] px-3 py-2.5'>
        <div>
          <h3 className='line-clamp-1 text-[13px] font-semibold text-[#f3f1ec] transition group-hover:text-[#e6be74]'>
            {judul}{' '}
            <span className='font-normal text-[#7e8894]'>({tahun})</span>
          </h3>
          <p className='line-clamp-1 text-[11px] text-[#8b95a1]'>{sutradara}</p>
        </div>

        <div className='mt-2 flex items-center justify-between text-xs'>
          {isWatchlist ? (
            <span className='text-[11px] font-medium text-[#8bc5e8]'>
              Daftar tonton
            </span>
          ) : Number(rating) > 0 ? (
            <span
              className='text-[12px] tracking-tight text-[#d4a95a]'
              title={`Rating ${rating}/10`}>
              {formatBintang(rating)}{' '}
              <span className='text-[11px] text-[#8b95a1]'>{rating}</span>
            </span>
          ) : (
            <span className='text-[11px] text-[#7e8894]'>Tanpa rating</span>
          )}
          <div className='flex items-center gap-1.5'>
            {jumlahTonton > 1 && (
              <span
                title={`Ditonton ${jumlahTonton} kali`}
                className='text-[10px] font-semibold text-[#8bc5e8]'>
                {jumlahTonton}×
              </span>
            )}
            {ulasan && (
              <span
                title='Memiliki ulasan'
                className='text-[10px] uppercase tracking-wider text-[#6e7885]'>
                Ulasan
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default memo(KartuFilm);
