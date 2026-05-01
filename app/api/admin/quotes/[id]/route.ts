import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { QuoteStatusInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface QuoteItem {
  productId: string;
  name: string;
  quantity: number;
  priceXofSnapshot: number | null;
}

interface Ctx {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = QuoteStatusInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_input' } },
      { status: 422 },
    );
  }
  const { status } = parsed.data;

  const quote = await prisma.quote.findUnique({ where: { id } });
  if (!quote) {
    return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
  }

  // Transition won → décrément atomique du stock + créations de stock_reservations.
  if (status === 'won' && quote.status !== 'won') {
    const items = (Array.isArray(quote.items) ? quote.items : []) as unknown as QuoteItem[];

    try {
      await prisma.$transaction(async (tx) => {
        const products = await tx.product.findMany({
          where: { id: { in: items.map((i) => i.productId) } },
        });
        for (const item of items) {
          const p = products.find((pp) => pp.id === item.productId);
          if (!p) {
            throw new Error(`Produit introuvable : ${item.name}`);
          }
          if (p.stock < item.quantity) {
            throw new Error(
              `Stock insuffisant pour "${p.name}" (${p.stock} disponible, ${item.quantity} demandé).`,
            );
          }
        }
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
          await tx.stockReservation.create({
            data: {
              productId: item.productId,
              customerId: quote.customerId,
              quoteId: quote.id,
              quantity: item.quantity,
              status: 'confirmed',
            },
          });
        }
        await tx.quote.update({
          where: { id },
          data: { status: 'won', closedAt: new Date() },
        });
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Erreur lors de la transaction.';
      return NextResponse.json(
        { ok: false, error: { code: 'stock_error', message: msg } },
        { status: 422 },
      );
    }

    return NextResponse.json({ ok: true });
  }

  // Autres transitions.
  const updates: { status: string; respondedAt?: Date; closedAt?: Date } = { status };
  if (status === 'responded' && !quote.respondedAt) updates.respondedAt = new Date();
  if (status === 'lost') updates.closedAt = new Date();

  await prisma.quote.update({ where: { id }, data: updates });
  return NextResponse.json({ ok: true });
}
