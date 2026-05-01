// Edge-safe (jose only — no Node bcrypt). Utilisable depuis middleware.ts.

import { SignJWT, jwtVerify } from 'jose';

const ALG = 'HS256';
const ACCESS_TTL_SECONDS = 60 * 60 * 24;

export const ACCESS_COOKIE = 'coko_admin';
export const ACCESS_COOKIE_MAX_AGE = ACCESS_TTL_SECONDS;

export interface JwtPayload {
  sub: string;
  email: string;
  role: 'admin' | 'editor';
}

function getSecret(): Uint8Array {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error('JWT_SECRET missing or too short (need ≥ 32 chars)');
  }
  return new TextEncoder().encode(s);
}

export async function signAccessToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(getSecret());
}

export async function verifyAccessToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: [ALG] });
    if (
      typeof payload.sub === 'string' &&
      typeof payload.email === 'string' &&
      (payload.role === 'admin' || payload.role === 'editor')
    ) {
      return { sub: payload.sub, email: payload.email, role: payload.role };
    }
    return null;
  } catch {
    return null;
  }
}
