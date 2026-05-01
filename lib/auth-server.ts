import { cookies } from 'next/headers';
import { ACCESS_COOKIE, verifyAccessToken } from './jwt';
import type { JwtPayload } from './jwt';

export async function getCurrentAdmin(): Promise<JwtPayload | null> {
  const store = await cookies();
  const token = store.get(ACCESS_COOKIE)?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}
