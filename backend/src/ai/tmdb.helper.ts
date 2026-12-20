/**
 * Helper TMDB API untuk poster dan verifikasi metadata film (tahun, sutradara,
 * rating TMDB, poster). Mendukung baik API Key v3 maupun Read Access Token v4.
 * Jika TMDB_API_KEY belum diisi di backend/.env, mengembalikan null dengan aman.
 */

export interface TmdbMovieDetails {
  tmdbId: number;
  judulResmi: string;
  tahun: number | null;
  sutradara: string | null;
  posterUrl: string | null;
  ratingTmdb: number | null;
}

function buildTmdbRequest(
  path: string,
  extraParams: Record<string, string> = {},
): { url: string; headers: Record<string, string> } | null {
  const credential = process.env.TMDB_API_KEY?.trim();
  if (!credential) return null;

  const isBearerToken = credential.startsWith('eyJ') || credential.length > 60;
  const params = new URLSearchParams(extraParams);
  if (!isBearerToken) {
    params.set('api_key', credential);
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (isBearerToken) {
    headers.Authorization = `Bearer ${credential}`;
  }

  const qs = params.toString();
  return {
    url: `https://api.themoviedb.org/3${path}${qs ? `?${qs}` : ''}`,
    headers,
  };
}

interface TmdbSearchResult {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
  vote_average?: number;
}

async function searchTmdbMovie(
  judul: string,
  tahun?: number,
): Promise<TmdbSearchResult | null> {
  if (!judul.trim()) return null;

  const params: Record<string, string> = {
    query: judul.trim(),
    include_adult: 'false',
  };
  if (tahun && Number.isInteger(tahun)) {
    params.year = String(tahun);
  }

  const req = buildTmdbRequest('/search/movie', params);
  if (!req) return null;

  const res = await fetch(req.url, {
    headers: req.headers,
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) return null;

  const data = (await res.json()) as { results?: TmdbSearchResult[] };
  if (!data.results?.length) return null;

  // Prioritaskan hasil yang memiliki poster agar tampilan tetap rapi
  return data.results.find((item) => Boolean(item.poster_path)) ?? data.results[0];
}

export async function fetchTmdbMovieDetails(
  judul: string,
  tahun?: number,
): Promise<TmdbMovieDetails | null> {
  try {
    let hit = await searchTmdbMovie(judul, tahun);
    if (!hit && tahun) {
      hit = await searchTmdbMovie(judul);
    }
    if (!hit) return null;

    const releaseYear = hit.release_date
      ? Number(hit.release_date.slice(0, 4))
      : null;

    let sutradara: string | null = null;
    const creditsReq = buildTmdbRequest(`/movie/${hit.id}/credits`);
    if (creditsReq) {
      try {
        const cRes = await fetch(creditsReq.url, {
          headers: creditsReq.headers,
          signal: AbortSignal.timeout(5000),
        });
        if (cRes.ok) {
          const cData = (await cRes.json()) as {
            crew?: Array<{ job?: string; name?: string }>;
          };
          const directors = (cData.crew || [])
            .filter((member) => member.job === 'Director' && member.name)
            .map((member) => member.name as string)
            .slice(0, 2);
          if (directors.length > 0) {
            sutradara = directors.join(', ');
          }
        }
      } catch {
        // Biarkan sutradara fallback dari AI bila panggilan credits timeout
      }
    }

    return {
      tmdbId: hit.id,
      judulResmi: hit.title || judul.trim(),
      tahun:
        releaseYear && Number.isInteger(releaseYear) ? releaseYear : null,
      sutradara,
      posterUrl: hit.poster_path
        ? `https://image.tmdb.org/t/p/w500${hit.poster_path}`
        : null,
      ratingTmdb:
        typeof hit.vote_average === 'number' && hit.vote_average > 0
          ? Number(hit.vote_average.toFixed(1))
          : null,
    };
  } catch {
    return null;
  }
}

export async function fetchTmdbPoster(
  judul: string,
  tahun?: number,
): Promise<string | null> {
  try {
    let hit = await searchTmdbMovie(judul, tahun);
    if (!hit && tahun) {
      hit = await searchTmdbMovie(judul);
    }
    return hit?.poster_path
      ? `https://image.tmdb.org/t/p/w500${hit.poster_path}`
      : null;
  } catch {
    return null;
  }
}
