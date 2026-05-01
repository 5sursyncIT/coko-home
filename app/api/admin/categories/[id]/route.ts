import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { AdminCategoryInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = AdminCategoryInput.partial().safeParse(raw);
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
    await prisma.category.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e) {
      const code = (e as { code: string }).code;
      if (code === 'P2002') {
        return NextResponse.json(
          { ok: false, error: { code: 'slug_taken', message: 'Slug déjà utilisé.' } },
          { status: 409 },
        );
      }
      if (code === 'P2025') {
        return NextResponse.json(
          { ok: false, error: { code: 'not_found' } },
          { status: 404 },
        );
      }
    }
    throw e;
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'category_has_products',
          message: `Impossible : ${productCount} produit${productCount > 1 ? 's' : ''} dans cette catégorie. Déplacez-les d'abord.`,
        },
      },
      { status: 409 },
    );
  }
  try {
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2025') {
      return NextResponse.json(
        { ok: false, error: { code: 'not_found' } },
        { status: 404 },
      );
    }
    throw e;
  }
}
