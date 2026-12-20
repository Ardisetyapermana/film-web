import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import {
  createRateLimitMiddleware,
  securityHeadersMiddleware,
} from './common/security.middleware.js';

const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

function parseAllowedOrigins(): string[] {
  const configured = process.env.CORS_ORIGINS?.trim();
  if (!configured) return DEFAULT_ALLOWED_ORIGINS;
  return configured
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);
}

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  if (process.env.NODE_ENV === 'production') {
    if (!process.env.AUTH_SECRET?.trim()) {
      throw new Error(
        'AUTH_SECRET wajib diset di environment saat menjalankan server pada mode production.',
      );
    }
    if (!process.env.DEMO_PASS_HASH?.trim() && !process.env.DEMO_PASS?.trim()) {
      throw new Error(
        'DEMO_PASS_HASH atau DEMO_PASS wajib diset di environment pada mode production.',
      );
    }
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Percayai reverse proxy (Render/Railway) agar req.ip pada rate limiter akurat
  app.set('trust proxy', 1);

  const allowedOrigins = parseAllowedOrigins();

  app.use(securityHeadersMiddleware);
  app.use(
    '/auth/login',
    createRateLimitMiddleware({
      windowMs: 60_000,
      maxRequests: 15,
      message: 'Terlalu banyak percobaan login. Coba lagi dalam 1 menit.',
    }),
  );
  app.use(
    '/ai',
    createRateLimitMiddleware({
      windowMs: 60_000,
      maxRequests: 25,
      message: 'Terlalu banyak permintaan AI dalam 1 menit. Tunggu sebentar.',
    }),
  );

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Izinkan non-browser/same-origin (origin undefined) dan origin terdaftar
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} tidak diizinkan oleh kebijakan CORS.`));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port, '0.0.0.0');
  logger.log(
    `Server CineList aktif di 0.0.0.0:${port} (CORS origins: ${allowedOrigins.join(', ')})`,
  );
}
await bootstrap();
