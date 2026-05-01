import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BulkInput = z.object({
  ids: z.array(z.string().uuid()).min(1).max(100),
  action: z.enum(['publish', 'unpublish', 'feature', 'unfeature']),
});

export async function PATCH(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = BulkInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_input' } },
      { status: 422 },
    );
  }
  const { ids, action } = parsed.data;
  const data =
    action === 'publish'
      ? { isPublished: true }
      : action === 'unpublish'
        ? { isPublished: false }
        : action === 'feature'
          ? { isFeatured: true }
          : { isFeatured: false };

  const result = await prisma.product.updateMany({
    where: { id: { in: ids } },
    data,
  });
  return NextResponse.json({ ok: true, data: { updated: result.count } });
}
