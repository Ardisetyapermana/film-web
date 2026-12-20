import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';

export interface AuthPayload {
  sub: string;
  role: string;
  exp: number;
}

function hashPasswordWithSalt(password: string, salt: string): Buffer {
  return scryptSync(password, salt, 64);
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly runtimeSalt = randomBytes(16).toString('hex');
  private cachedPassHash: { rawSource: string; hash: Buffer } | null = null;

  private getSecret(): string {
    const secret = process.env.AUTH_SECRET?.trim();
    if (secret) return secret;

    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'AUTH_SECRET wajib dikonfigurasi di environment pada mode production.',
      );
    }
    return 'cinelist-dev-auth-secret-ubah-di-env';
  }

  private getExpectedPasswordHash(expectedPass: string): Buffer {
    if (this.cachedPassHash?.rawSource === expectedPass) {
      return this.cachedPassHash.hash;
    }
    const hash = hashPasswordWithSalt(expectedPass, this.runtimeSalt);
    this.cachedPassHash = { rawSource: expectedPass, hash };
    return hash;
  }

  private verifyPassword(inputPassword: string): boolean {
    // Mendukung format hash tersimpan: DEMO_PASS_HASH="salt:hexHash" (scrypt)
    const configuredHash = process.env.DEMO_PASS_HASH?.trim();
    if (configuredHash && configuredHash.includes(':')) {
      const [salt, hexHash] = configuredHash.split(':');
      if (!salt || !hexHash) return false;
      const expected = Buffer.from(hexHash, 'hex');
      const actual = hashPasswordWithSalt(inputPassword, salt);
      return (
        expected.length === actual.length && timingSafeEqual(actual, expected)
      );
    }

    const configuredPass = process.env.DEMO_PASS?.trim();
    if (!configuredPass && process.env.NODE_ENV === 'production') {
      return false;
    }

    const expectedPass = configuredPass || 'cinelist123';
    const expected = this.getExpectedPasswordHash(expectedPass);
    const actual = hashPasswordWithSalt(inputPassword, this.runtimeSalt);
    return (
      expected.length === actual.length && timingSafeEqual(actual, expected)
    );
  }

  private sign(data: string): string {
    return createHmac('sha256', this.getSecret())
      .update(data)
      .digest('base64url');
  }

  login(
    username: unknown,
    password: unknown,
  ): {
    accessToken: string;
    user: { username: string; role: string };
  } {
    const expectedUser = process.env.DEMO_USER || 'admin';

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      username.trim() !== expectedUser ||
      !this.verifyPassword(password)
    ) {
      this.logger.warn('Percobaan login gagal (kredensial tidak cocok).');
      throw new UnauthorizedException('Username atau password salah');
    }

    const payload: AuthPayload = {
      sub: expectedUser,
      role: 'user',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    };

    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
      'base64url',
    );
    const signature = this.sign(encodedPayload);

    return {
      accessToken: `${encodedPayload}.${signature}`,
      user: { username: expectedUser, role: 'user' },
    };
  }

  verifyToken(token: string): AuthPayload {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Format token tidak valid');
    }

    const [encodedPayload, signature] = parts;
    const expectedSig = this.sign(encodedPayload);

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      throw new UnauthorizedException('Token autentikasi tidak valid');
    }

    let payload: AuthPayload;
    try {
      payload = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString('utf-8'),
      ) as AuthPayload;
    } catch {
      throw new UnauthorizedException('Payload token rusak');
    }

    if (!payload.exp || Date.now() > payload.exp) {
      throw new UnauthorizedException(
        'Token sudah kedaluwarsa, silakan login ulang',
      );
    }

    return payload;
  }
}
