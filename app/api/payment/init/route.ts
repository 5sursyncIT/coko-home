import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getPaytechConfig, getPaymentSettingsRaw } from '@/lib/payment/config';
import { requestPayment } from '@/lib/payment/paytech';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Input = z.object({
  token: z.string().uuid(),
});

/**
 * Démarre une transaction PayTech à partir du token de lien public.
 * Retourne `redirectUrl` que le client va ouvrir directement.
 */
export async function POST(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = Input.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { code: 'invalid_input' } }, { status: 422 });
  }

  const quote = await prisma.quote.findUnique({
    where: { paymentLinkToken: parsed.data.token },
    include: { customer: true },
  });
  if (!quote) {
    return NextResponse.json({ ok: false, error: { code: 'not_found' } }, { status: 404 });
  }
  if (
    !quote.paymentLinkExpiresAt ||
    quote.paymentLinkExpiresAt < new Date() ||
    !quote.paymentLinkAmountXof
  ) {
    return NextResponse.json({ ok: false, error: { code: 'expired' } }, { status: 410 });
  }
  if (quote.paymentStatus === 'paid') {
    return NextResponse.json({ ok: false, error: { code: 'already_paid' } }, { status: 409 });
  }

  const config = await getPaytechConfig();
  if (!config) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'paytech_not_configured',
          message: 'Configuration PayTech manquante côté serveur.',
        },
      },
      { status: 503 },
    );
  }

  const settings = await getPaymentSettingsRaw();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const result = await requestPayment(
    {
      itemName: `Devis ${quote.publicRef}`,
      itemPriceXof: quote.paymentLinkAmountXof,
      refCommand: quote.publicRef,
      commandName: `Coko-Home — ${quote.publicRef}`,
      ipnUrl: `${baseUrl.replace(/\/$/, '')}/api/webhooks/paytech`,
      successUrl: `${baseUrl.replace(/\/$/, '')}/payer/succes?token=${quote.paymentLinkToken}`,
      cancelUrl: `${baseUrl.replace(/\/$/, '')}/payer/echec?token=${quote.paymentLinkToken}`,
      customField: { quoteId: quote.id, publicRef: quote.publicRef },
      ...(settings.paytechTargetPayment && { targetPayment: settings.paytechTargetPayment }),
    },
    config,
  );

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: { code: 'paytech_request_failed', message: result.error } },
      { status: 502 },
    );
  }

  // Crée un Payment en `pending` pour traçabilité (le webhook le passera à success/failed).
  await prisma.payment.create({
    data: {
      quoteId: quote.id,
      amountXof: quote.paymentLinkAmountXof,
      currency: 'XOF',
      method: settings.paytechTargetPayment ?? 'unspecified',
      provider: 'paytech',
      providerTransactionId: result.token,
      status: 'pending',
    },
  });

  return NextResponse.json({ ok: true, data: { redirectUrl: result.redirectUrl } });
}
