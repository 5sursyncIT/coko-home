import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { PaymentLinkGenerateInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface Ctx {
  params: Promise<{ id: string }>;
}

/**
 * Génère un lien de paiement pour un devis. Le devis doit être en status='won'.
 * Retourne l'URL publique à transmettre au client (manuellement via WhatsApp).
 */
export async function POST(req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = PaymentLinkGenerateInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_input', message: parsed.error.issues[0]?.message } },
      { status: 422 },
    );
  }

  const quote = await prisma.quote.findUnique({ where: { id } });
  if (!quote) {
    return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
  }
  if (quote.status !== 'won') {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'invalid_status',
          message: `Le devis doit être en statut « won » (actuel : ${quote.status}).`,
        },
      },
      { status: 422 },
    );
  }

  const token = randomUUID();
  const expiresAt = new Date(Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000);

  await prisma.quote.update({
    where: { id },
    data: {
      paymentLinkToken: token,
      paymentLinkExpiresAt: expiresAt,
      paymentLinkAmountXof: parsed.data.amountXof,
      paymentStatus: quote.paymentStatus ?? 'pending',
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const url = `${baseUrl.replace(/\/$/, '')}/payer/${token}`;

  return NextResponse.json({ ok: true, data: { token, url, expiresAt: expiresAt.toISOString() } });
}

/**
 * Révoque un lien de paiement existant (le rend inutilisable sans toucher
 * aux paiements déjà effectués).
 */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  try {
    await prisma.quote.update({
      where: { id },
      data: {
        paymentLinkToken: null,
        paymentLinkExpiresAt: null,
        paymentLinkAmountXof: null,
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
