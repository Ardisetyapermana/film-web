import { Global, Injectable, Logger, Module } from '@nestjs/common';

export interface TmdbMovieDetails {
  tmdbId: number;
  judulResmi: string;
  tahun: number | null;
  sutradara: string | null;
  posterUrl: string | null;
  ratingTmdb: number | null;
}

interface TmdbSearchResult {
  id: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
  vote_average?: number;
}

@Injectable()
export class TmdbService {
  private readonly logger = new Logger(TmdbService.name);

  private buildRequest(
    path: string,
    extraParams: Record<string, string> = {},
  ): { url: string; headers: Record<string, string> } | null {
    const credential = process.env.TMDB_API_KEY?.trim();
    if (!credential) return null;

    const isBearerToken =
      credential.startsWith('eyJ') || credential.length > 60;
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

  private async searchMovie(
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

    const req = this.buildRequest('/search/movie', params);
    if (!req) return null;

    const res = await fetch(req.url, {
      headers: req.headers,
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      this.logger.warn(
        `TMDB search gagal (HTTP ${res.status}) untuk "${judul}".`,
      );
      return null;
    }

    const data = (await res.json()) as { results?: TmdbSearchResult[] };
    if (!data.results?.length) return null;

    return (
      data.results.find((item) => Boolean(item.poster_path)) ?? data.results[0]
    );
  }

  async fetchMovieDetails(
    judul: string,
    tahun?: number,
  ): Promise<TmdbMovieDetails | null> {
    try {
      let hit = await this.searchMovie(judul, tahun);
      if (!hit && tahun) {
        hit = await this.searchMovie(judul);
      }
      if (!hit) return null;

      const releaseYear = hit.release_date
        ? Number(hit.release_date.slice(0, 4))
        : null;

      let sutradara: string | null = null;
      const creditsReq = this.buildRequest(`/movie/${hit.id}/credits`);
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
        } catch (err) {
          this.logger.warn(
            `TMDB credits timeout/error untuk id=${hit.id}: ${err instanceof Error ? err.message : 'unknown'}`,
          );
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
    } catch (err) {
      this.logger.warn(
        `TMDB fetchMovieDetails gagal untuk "${judul}": ${err instanceof Error ? err.message : 'unknown'}`,
      );
      return null;
    }
  }

  async fetchPoster(judul: string, tahun?: number): Promise<string | null> {
    try {
      let hit = await this.searchMovie(judul, tahun);
      if (!hit && tahun) {
        hit = await this.searchMovie(judul);
      }
      return hit?.poster_path
        ? `https://image.tmdb.org/t/p/w500${hit.poster_path}`
        : null;
    } catch (err) {
      this.logger.warn(
        `TMDB fetchPoster gagal untuk "${judul}": ${err instanceof Error ? err.message : 'unknown'}`,
      );
      return null;
    }
  }
}

@Global()
@Module({
  providers: [TmdbService],
  exports: [TmdbService],
})
export class IntegrationsModule {}
