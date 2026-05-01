import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';

const SESSION_COOKIE = 'coko_sid';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function getOrCreateSessionId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(SESSION_COOKIE);
  if (existing?.value) return existing.value;

  const sid = randomBytes(16).toString('hex');
  store.set(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ONE_YEAR_SECONDS,
    path: '/',
  });
  return sid;
}

export async function getSessionId(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}
