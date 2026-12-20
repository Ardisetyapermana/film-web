import type { NextFunction, Request, Response } from 'express';

/**
 * Menambahkan HTTP security headers dasar (setara proteksi inti Helmet)
 * tanpa ketergantungan eksternal tambahan.
 */
export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()',
  );
  next();
}

interface RateBucket {
  count: number;
  resetAt: number;
}

/**
 * Rate limiter in-memory berbasis sliding window sederhana untuk melindungi
 * endpoint sensitif (/auth/login & /ai/*) dari brute-force dan penyalahgunaan kuota.
 */
export function createRateLimitMiddleware(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${clientIp}:${req.baseUrl || req.path}`;
    const current = buckets.get(key);

    if (!current || now > current.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    if (current.count >= options.maxRequests) {
      const retryAfterSec = Math.max(
        1,
        Math.ceil((current.resetAt - now) / 1000),
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        statusCode: 429,
        error: 'Too Many Requests',
        message: options.message,
      });
      return;
    }

    current.count += 1;
    next();
  };
}
