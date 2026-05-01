import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AdminCategoryInput, AdminCategoryReorderInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = AdminCategoryInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_input', message: parsed.error.issues[0]?.message ?? 'Données invalides.' },
      },
      { status: 422 },
    );
  }
  try {
    const cat = await prisma.category.create({ data: parsed.data });
    return NextResponse.json({ ok: true, data: { id: cat.id } }, { status: 201 });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2002') {
      return NextResponse.json(
        { ok: false, error: { code: 'slug_taken', message: 'Ce slug est déjà utilisé.' } },
        { status: 409 },
      );
    }
    throw e;
  }
}

/** Réordonne en bloc (drag-and-drop). Body: { order: [categoryId, ...] }. */
export async function PUT(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = AdminCategoryReorderInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_input', message: 'Liste invalide.' } },
      { status: 422 },
    );
  }
  await prisma.$transaction(
    parsed.data.order.map((id, idx) =>
      prisma.category.update({ where: { id }, data: { sortOrder: idx + 1 } }),
    ),
  );
  return NextResponse.json({ ok: true });
}
