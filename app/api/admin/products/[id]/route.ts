import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { AdminProductInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = AdminProductInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_input', message: parsed.error.issues[0]?.message ?? 'Données invalides.' },
      },
      { status: 422 },
    );
  }
  const d = parsed.data;
  try {
    await prisma.product.update({
      where: { id },
      data: {
        slug: d.slug,
        sku: d.sku || null,
        name: d.name,
        description: d.description,
        priceXof: d.priceXof,
        stock: d.stock,
        stockThreshold: d.stockThreshold,
        categoryId: d.categoryId,
        originCountry: d.originCountry || null,
        images: d.images as unknown as Prisma.InputJsonValue,
        isPublished: d.isPublished,
        isFeatured: d.isFeatured,
        metadata: d.metadata as unknown as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e) {
      const code = (e as { code: string }).code;
      if (code === 'P2002') {
        const target = (e as { meta?: { target?: string[] } }).meta?.target?.join(',') ?? '';
        const isSku = target.includes('sku');
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: isSku ? 'sku_taken' : 'slug_taken',
              message: isSku ? 'Ce SKU est déjà utilisé.' : 'Ce slug est déjà utilisé.',
            },
          },
          { status: 409 },
        );
      }
      if (code === 'P2025') {
        return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
      }
    }
    throw e;
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
  }

  // Règle docs/03 : pas de suppression d'un produit publié — on dépublie.
  if (product.isPublished) {
    await prisma.product.update({ where: { id }, data: { isPublished: false } });
    return NextResponse.json({ ok: true, data: { unpublished: true } });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
