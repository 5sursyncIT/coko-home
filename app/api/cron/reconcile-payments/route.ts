import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAuthorizedCron } from '@/lib/cron-auth';
import { getPaytechConfig } from '@/lib/payment/config';
import { getPaymentStatus } from '@/lib/payment/paytech';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Reconciliation quotidienne :
 * pour chaque payment status='pending' depuis 30+ minutes (≤ 7 jours),
 * interroge PayTech `get-status` et met à jour si nécessaire.
 *
 * Couvre les webhooks IPN qui ne seraient pas arrivés (réseau, downtime).
 *
 * Crontab Linux exemple (3h du matin) :
 *   0 3 * * * curl -fsS -H "Authorization: Bearer ${CRON_SECRET}" \
 *             http://localhost:3000/api/cron/reconcile-payments > /dev/null
 */
export async function GET(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const config = await getPaytechConfig();
  if (!config) {
    return NextResponse.json(
      { ok: false, error: 'paytech_not_configured' },
      { status: 503 },
    );
  }

  const now = Date.now();
  const cutoffOld = new Date(now - 30 * 60 * 1000); // > 30 min
  const cutoffYoung = new Date(now - 7 * 24 * 3600 * 1000); // < 7 jours

  const pending = await prisma.payment.findMany({
    where: {
      provider: 'paytech',
      status: 'pending',
      providerTransactionId: { not: null },
      createdAt: { lt: cutoffOld, gt: cutoffYoung },
    },
    take: 50,
    orderBy: { createdAt: 'asc' },
  });

  let confirmed = 0;
  let failed = 0;
  let stillPending = 0;

  for (const p of pending) {
    if (!p.providerTransactionId) continue;
    const status = await getPaymentStatus(p.providerTransactionId, config);
    if (!status.found) continue;

    const mapped = mapPaytechStatus(status.status);
    if (mapped === 'pending') {
      stillPending++;
      continue;
    }

    await prisma.payment.update({
      where: { id: p.id },
      data: {
        status: mapped,
        webhookReceivedAt: p.webhookReceivedAt ?? new Date(),
      },
    });

    if (mapped === 'success' && p.quoteId) {
      const q = await prisma.quote.findUnique({ where: { id: p.quoteId } });
      if (q && q.paymentStatus !== 'paid') {
        await prisma.quote.update({
          where: { id: p.quoteId },
          data: { paymentStatus: 'paid', closedAt: new Date() },
        });
      }
      confirmed++;
    } else if (mapped === 'failed') {
      failed++;
    }
  }

  return NextResponse.json({
    ok: true,
    data: {
      checked: pending.length,
      confirmed,
      failed,
      stillPending,
      ranAt: new Date().toISOString(),
    },
  });
}

function mapPaytechStatus(status: string | undefined): 'pending' | 'success' | 'failed' {
  if (!status) return 'pending';
  const s = status.toLowerCase();
  if (s.includes('success') || s === 'paid' || s === 'completed') return 'success';
  if (s.includes('fail') || s === 'canceled' || s === 'cancelled' || s === 'expired') {
    return 'failed';
  }
  return 'pending';
}
