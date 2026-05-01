import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { AdminUserCreateInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = AdminUserCreateInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_input', message: parsed.error.issues[0]?.message },
      },
      { status: 422 },
    );
  }
  const { email, password, role } = parsed.data;
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.adminUser.create({
      data: { email: email.toLowerCase(), passwordHash, role },
    });
    return NextResponse.json({ ok: true, data: { id: user.id } }, { status: 201 });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2002') {
      return NextResponse.json(
        { ok: false, error: { code: 'email_taken', message: 'Email déjà utilisé.' } },
        { status: 409 },
      );
    }
    throw e;
  }
}
