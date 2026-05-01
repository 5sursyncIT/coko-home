import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { AdminProductInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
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
    const product = await prisma.product.create({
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
    return NextResponse.json({ ok: true, data: { id: product.id } }, { status: 201 });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2002') {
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
    throw e;
  }
}
