import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPassword } from '@/lib/auth';
import { ACCESS_COOKIE, ACCESS_COOKIE_MAX_AGE, signAccessToken } from '@/lib/jwt';
import { LoginInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = LoginInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_input' } },
      { status: 422 },
    );
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!user || user.disabledAt) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_credentials' } },
      { status: 401 },
    );
  }

  const ok = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_credentials' } },
      { status: 401 },
    );
  }

  if (user.role !== 'admin' && user.role !== 'editor') {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_role' } },
      { status: 401 },
    );
  }

  const token = await signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ACCESS_COOKIE_MAX_AGE,
    path: '/',
  });
  return res;
}
