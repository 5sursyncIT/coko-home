import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAuthorizedCron } from '@/lib/cron-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Marque les liens de paiement expirés en `payment_status='expired'`
 * (sauf si le devis est déjà payé / remboursé). À appeler toutes les heures.
 *
 * Crontab Linux exemple :
 *   0 * * * * curl -fsS -H "Authorization: Bearer ${CRON_SECRET}" \
 *             http://localhost:3000/api/cron/expire-payment-links > /dev/null
 */
export async function GET(req: NextRequest) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const result = await prisma.quote.updateMany({
    where: {
      paymentLinkExpiresAt: { lt: now },
      paymentLinkToken: { not: null },
      paymentStatus: { notIn: ['paid', 'refunded', 'expired'] },
    },
    data: { paymentStatus: 'expired' },
  });

  return NextResponse.json({ ok: true, data: { expired: result.count, ranAt: now.toISOString() } });
}
