import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AdminCustomerInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = AdminCustomerInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_input', message: parsed.error.issues[0]?.message },
      },
      { status: 422 },
    );
  }
  const d = parsed.data;
  try {
    await prisma.customer.update({
      where: { id },
      data: {
        ...(d.name !== undefined && { name: d.name || null }),
        ...(d.location !== undefined && { location: d.location || null }),
        ...(d.notes !== undefined && { notes: d.notes || null }),
        ...(d.tags !== undefined && { tags: d.tags ?? [] }),
      },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2025') {
      return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
    }
    throw e;
  }
}
