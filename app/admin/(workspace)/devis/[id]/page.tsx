import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { formatXof } from '@/lib/format';
import { DevisActions } from './devis-actions';
import { PaymentLink } from './payment-link';

interface PageProps {
  params: Promise<{ id: string }>;
}

interface QuoteItem {
  productId: string;
  name: string;
  quantity: number;
  priceXofSnapshot: number | null;
}

const STATUS_LABEL: Record<string, string> = {
  sent: 'Reçu',
  responded: 'Répondu',
  won: 'Gagné',
  lost: 'Perdu',
};

export default async function DevisDetailPage({ params }: PageProps) {
  const { id } = await params;
  const quote = await prisma.quote.findUnique({
    where: { id },
    include: { customer: true },
  });
  if (!quote) notFound();

  const items = (Array.isArray(quote.items) ? quote.items : []) as unknown as QuoteItem[];
  const total = items.reduce(
    (sum, it) => sum + (it.priceXofSnapshot ?? 0) * it.quantity,
    0,
  );
  const hasPrices = items.some((i) => typeof i.priceXofSnapshot === 'number');

  return (
    <div>
      <Link
        href="/admin/devis"
        className="font-mono text-[11px] uppercase tracking-wider text-steel hover:text-ocre-deep transition-colors"
      >
        ← Retour aux devis
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline gap-3">
        <h1 className="ck-display text-[28px] sm:text-[36px] text-charcoal">
          Devis <span className="font-mono">{quote.publicRef}</span>
        </h1>
        <span className="ck-tag ck-tag-import">{STATUS_LABEL[quote.status] ?? quote.status}</span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Client */}
        <section className="rounded-lg border border-paper-2 bg-white p-5">
          <h2
            className="font-display font-extrabold uppercase text-[16px] mb-3 pb-3 border-b border-paper-2"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Client
          </h2>
          <dl className="space-y-2 text-[14px]">
            <Row label="Nom" value={quote.customer.name ?? '—'} />
            <Row label="Téléphone" value={quote.customer.phoneE164} mono />
            <Row label="Lieu" value={quote.location} />
          </dl>
          <Link
            href={`/admin/clients/${quote.customer.id}`}
            className="mt-4 inline-flex font-mono text-[11px] uppercase tracking-wider text-ocre-deep hover:underline"
          >
            Fiche client →
          </Link>
          {quote.message && (
            <div className="mt-4 pt-4 border-t border-paper-2">
              <div className="ck-eyebrow mb-2">Message du client</div>
              <p className="whitespace-pre-line rounded-lg bg-paper p-3 text-[14px] text-graphite">
                {quote.message}
              </p>
            </div>
          )}
        </section>

        {/* Statut */}
        <section className="rounded-lg border border-paper-2 bg-white p-5">
          <h2
            className="font-display font-extrabold uppercase text-[16px] mb-3 pb-3 border-b border-paper-2"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Statut & timeline
          </h2>
          <div className="space-y-2 text-[13px]">
            <TimelineRow label="Reçu" date={quote.sentAt} />
            <TimelineRow label="Répondu" date={quote.respondedAt} />
            <TimelineRow label="Clôturé" date={quote.closedAt} />
          </div>
          <div className="mt-5 pt-4 border-t border-paper-2">
            <DevisActions quoteId={quote.id} currentStatus={quote.status} />
          </div>
        </section>
      </div>

      <div className="mt-4">
        <PaymentLink
          quoteId={quote.id}
          status={quote.status}
          totalSnapshotXof={total}
          current={{
            token: quote.paymentLinkToken,
            url: quote.paymentLinkToken
              ? `${process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? ''}/payer/${quote.paymentLinkToken}`
              : null,
            expiresAt: quote.paymentLinkExpiresAt?.toISOString() ?? null,
            amountXof: quote.paymentLinkAmountXof,
            paymentStatus: quote.paymentStatus,
          }}
        />
      </div>

      <section className="mt-4 rounded-lg border border-paper-2 bg-white">
        <div className="flex items-baseline justify-between gap-3 px-5 py-4 border-b border-paper-2">
          <h2
            className="font-display font-extrabold uppercase text-[16px]"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Articles ({items.length})
          </h2>
          {hasPrices && (
            <div className="flex items-baseline gap-2">
              <span className="ck-eyebrow">Total snapshot</span>
              <span
                className="font-display font-extrabold text-[20px]"
                style={{ fontStretch: '75%' }}
              >
                {formatXof(total)}
              </span>
            </div>
          )}
        </div>
        {items.length > 0 ? (
          <table className="min-w-full text-sm">
            <thead className="bg-paper">
              <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
                <th className="px-5 py-2.5">Produit</th>
                <th className="px-5 py-2.5 text-right">Quantité</th>
                <th className="px-5 py-2.5 text-right">Prix unitaire</th>
                <th className="px-5 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-2">
              {items.map((it) => (
                <tr key={it.productId}>
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/produits/${it.productId}`}
                      className="font-medium hover:text-ocre-deep transition-colors"
                    >
                      {it.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-right font-mono">{it.quantity}</td>
                  <td className="px-5 py-3 text-right">
                    {it.priceXofSnapshot !== null
                      ? formatXof(it.priceXofSnapshot)
                      : 'Sur devis'}
                  </td>
                  <td className="px-5 py-3 text-right font-mono font-semibold">
                    {it.priceXofSnapshot !== null
                      ? formatXof(it.priceXofSnapshot * it.quantity)
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="px-5 py-8 text-center text-steel">
            Pas d&apos;articles — devis purement descriptif.
          </p>
        )}
      </section>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="font-mono text-[11px] uppercase tracking-wider text-steel">{label}</dt>
      <dd className={`text-[14px] font-medium ${mono ? 'font-mono' : ''}`}>{value}</dd>
    </div>
  );
}

function TimelineRow({ label, date }: { label: string; date: Date | null }) {
  return (
    <div className="flex justify-between items-center">
      <span className={`font-mono text-[11px] uppercase tracking-wider ${date ? 'text-charcoal' : 'text-steel/60'}`}>
        {label}
      </span>
      <span className={`font-mono text-[12px] ${date ? 'text-charcoal' : 'text-steel/40'}`}>
        {date ? date.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
      </span>
    </div>
  );
}
