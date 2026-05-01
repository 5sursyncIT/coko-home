import { NextResponse } from 'next/server';
import { ACCESS_COOKIE } from '@/lib/jwt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ACCESS_COOKIE, '', { maxAge: 0, path: '/' });
  return res;
}
