import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';

export interface AuthPayload {
  sub: string;
  role: string;
  exp: number;
}

@Injectable()
export class AuthService {
  private getSecret(): string {
    return process.env.AUTH_SECRET || 'cinelist-dev-auth-secret-ubah-di-env';
  }

  private sign(data: string): string {
    return createHmac('sha256', this.getSecret())
      .update(data)
      .digest('base64url');
  }

  login(username: unknown, password: unknown): {
    accessToken: string;
    user: { username: string; role: string };
  } {
    const expectedUser = process.env.DEMO_USER || 'admin';
    const expectedPass = process.env.DEMO_PASS || 'cinelist123';

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      username.trim() !== expectedUser ||
      password !== expectedPass
    ) {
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
      throw new UnauthorizedException('Token sudah kedaluwarsa, silakan login ulang');
    }

    return payload;
  }
}
