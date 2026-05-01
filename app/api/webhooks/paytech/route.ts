import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { getPaytechConfig } from '@/lib/payment/config';
import { verifyIpnSignature, decodeCustomField, type IpnPayload } from '@/lib/payment/paytech';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Webhook IPN PayTech.
 *
 * Format payload : PayTech POST en `application/x-www-form-urlencoded` ou en JSON
 * selon l'intégration. On tente les deux.
 *
 * Validation : HMAC-SHA256(api_secret, "${final_item_price}|${ref_command}|${api_key}")
 * doit égaler `payload.hmac_compute`. Voir lib/payment/paytech.ts → verifyIpnSignature().
 *
 * Idempotence : `provider_transaction_id` (= token PayTech) est UNIQUE par provider.
 * Si on reçoit le même token deux fois avec status `success`, on n'applique l'effet qu'une fois.
 *
 * On répond toujours 200 sur HMAC valide (sinon PayTech retentera).
 * On répond 403 sur signature invalide.
 */
export async function POST(req: NextRequest) {
  // Lecture body (form-urlencoded ou JSON).
  const ct = req.headers.get('content-type') ?? '';
  let payload: IpnPayload;
  try {
    if (ct.includes('application/json')) {
      payload = (await req.json()) as IpnPayload;
    } else {
      const fd = await req.formData();
      payload = Object.fromEntries(fd.entries()) as unknown as IpnPayload;
      // Les champs numériques doivent être normalisés (PayTech envoie des strings via form-data).
      if (typeof payload.final_item_price === 'string') {
        const n = Number(payload.final_item_price);
        if (Number.isFinite(n)) payload.final_item_price = n;
      }
    }
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid_body' }, { status: 400 });
  }

  const config = await getPaytechConfig();
  if (!config) {
    console.error('[paytech-webhook] PayTech non configuré, rejet du webhook.');
    return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });
  }

  if (!verifyIpnSignature(payload, config)) {
    console.warn('[paytech-webhook] Signature invalide', {
      ref_command: payload.ref_command,
      type_event: payload.type_event,
    });
    return NextResponse.json({ ok: false, error: 'invalid_signature' }, { status: 403 });
  }

  const token =
    typeof payload.token === 'string' ? payload.token : null;
  const refCommand = typeof payload.ref_command === 'string' ? payload.ref_command : null;
  const typeEvent = typeof payload.type_event === 'string' ? payload.type_event : '';
  const finalAmount =
    typeof payload.final_item_price === 'number'
      ? payload.final_item_price
      : Number(payload.final_item_price);
  const method = typeof payload.payment_method === 'string' ? payload.payment_method : 'unknown';

  if (!token || !refCommand) {
    return NextResponse.json({ ok: false, error: 'missing_fields' }, { status: 400 });
  }

  const customField = decodeCustomField(
    typeof payload.custom_field === 'string' ? payload.custom_field : null,
  );
  const quoteId =
    customField && typeof customField.quoteId === 'string' ? customField.quoteId : null;

  // Mappage type_event → status interne payment.
  const targetPaymentStatus =
    typeEvent === 'sale_complete'
      ? 'success'
      : typeEvent === 'sale_canceled'
        ? 'failed'
        : typeEvent === 'refund_complete'
          ? 'refunded'
          : 'pending';

  const rawPayload = payload as unknown as Prisma.InputJsonValue;

  // Idempotence : upsert sur (provider, providerTransactionId).
  // Si la ligne existe déjà avec status=success, on n'applique pas une 2ᵉ fois la
  // mise à jour du quote — c'est juste un re-traitement bénin du même event.
  const existing = await prisma.payment.findUnique({
    where: {
      provider_providerTransactionId: { provider: 'paytech', providerTransactionId: token },
    },
  });

  const wasAlreadySuccess = existing?.status === 'success';

  await prisma.payment.upsert({
    where: {
      provider_providerTransactionId: { provider: 'paytech', providerTransactionId: token },
    },
    update: {
      status: targetPaymentStatus,
      method,
      webhookReceivedAt: new Date(),
      rawPayload,
      ...(Number.isFinite(finalAmount) && { amountXof: finalAmount }),
      ...(quoteId && !existing?.quoteId && { quoteId }),
    },
    create: {
      provider: 'paytech',
      providerTransactionId: token,
      quoteId: quoteId ?? null,
      amountXof: Number.isFinite(finalAmount) ? finalAmount : 0,
      currency: 'XOF',
      method,
      status: targetPaymentStatus,
      webhookReceivedAt: new Date(),
      rawPayload,
    },
  });

  // Update du devis : seulement la 1ʳᵉ fois qu'on passe à success / refunded.
  // (Ou si on transitionne vers failed depuis pending.)
  const targetQuoteId =
    quoteId ?? (await prisma.quote.findUnique({ where: { publicRef: refCommand } }))?.id ?? null;

  if (targetQuoteId && !wasAlreadySuccess) {
    if (targetPaymentStatus === 'success') {
      await prisma.quote.update({
        where: { id: targetQuoteId },
        data: { paymentStatus: 'paid', closedAt: new Date() },
      });
    } else if (targetPaymentStatus === 'refunded') {
      await prisma.quote.update({
        where: { id: targetQuoteId },
        data: { paymentStatus: 'refunded' },
      });
    } else if (targetPaymentStatus === 'failed') {
      const q = await prisma.quote.findUnique({ where: { id: targetQuoteId } });
      // On ne passe à 'failed' que si le devis n'a pas déjà été payé.
      if (q && q.paymentStatus !== 'paid') {
        await prisma.quote.update({
          where: { id: targetQuoteId },
          data: { paymentStatus: 'failed' },
        });
      }
    }
  }

  return NextResponse.json({ ok: true });
}

/**
 * GET pour vérifier que l'URL répond (ping santé). PayTech ne s'en sert pas mais
 * pratique pour debug.
 */
export async function GET() {
  return NextResponse.json({ ok: true, endpoint: 'paytech-ipn' });
}
