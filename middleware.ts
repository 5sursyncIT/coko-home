import { NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE, verifyAccessToken } from '@/lib/jwt';

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Routes publiques admin (pas de check JWT).
  if (path === '/admin/login') return NextResponse.next();

  const token = request.cookies.get(ACCESS_COOKIE)?.value;
  const ok = token ? await verifyAccessToken(token) : null;

  if (path.startsWith('/api/admin')) {
    if (!ok) {
      return NextResponse.json(
        { ok: false, error: { code: 'unauthorized' } },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  if (path.startsWith('/admin')) {
    if (!ok) {
      const url = new URL('/admin/login', request.url);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
