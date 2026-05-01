import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { AdminUserPatchInput } from '@/lib/validation';
import { getCurrentAdmin } from '@/lib/auth-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = AdminUserPatchInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_input' } },
      { status: 422 },
    );
  }
  const { role, password, disabled } = parsed.data;

  const me = await getCurrentAdmin();

  const data: Record<string, unknown> = {};
  if (role !== undefined) data.role = role;
  if (password !== undefined) data.passwordHash = await bcrypt.hash(password, 12);
  if (disabled !== undefined) {
    if (disabled && me?.sub === id) {
      return NextResponse.json(
        { ok: false, error: { code: 'self_disable', message: 'Impossible de se désactiver soi-même.' } },
        { status: 422 },
      );
    }
    data.disabledAt = disabled ? new Date() : null;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ ok: true });
  }
  try {
    await prisma.adminUser.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2025') {
      return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
    }
    throw e;
  }
}
