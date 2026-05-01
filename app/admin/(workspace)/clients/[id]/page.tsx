import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { formatSenegalPhone } from '@/lib/whatsapp';
import { CustomerEditor } from './customer-editor';

interface PageProps {
  params: Promise<{ id: string }>;
}

const CONTEXT_LABELS: Record<string, string> = {
  product: 'Fiche produit',
  quote: 'Devis envoyé',
  header: 'Header',
  floating: 'Bouton flottant',
  footer: 'Footer',
};

const STATUS_LABEL: Record<string, string> = {
  sent: 'Reçu',
  responded: 'Répondu',
  won: 'Gagné',
  lost: 'Perdu',
};

export default async function CustomerDetailPage({ params }: PageProps) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      quotes: { orderBy: { sentAt: 'desc' } },
      whatsappEvents: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: { product: true },
      },
    },
  });
  if (!customer) notFound();

  return (
    <div>
      <Link
        href="/admin/clients"
        className="font-mono text-[11px] uppercase tracking-wider text-steel hover:text-ocre-deep transition-colors"
      >
        ← Retour aux clients
      </Link>
      <div className="mt-2 flex flex-wrap items-baseline gap-3">
        <h1 className="ck-display text-[28px] sm:text-[36px] text-charcoal">
          {customer.name ?? 'Client anonyme'}
        </h1>
        {customer.totalQuotes >= 2 && (
          <span className="ck-tag ck-tag-import">RÉCURRENT</span>
        )}
      </div>
      <p className="mt-1 font-mono text-[13px] text-steel">
        {formatSenegalPhone(customer.phoneE164)} · vu pour la 1ʳᵉ fois le{' '}
        {customer.firstSeenAt.toLocaleDateString('fr-FR')}
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_3fr]">
        {/* Édition */}
        <CustomerEditor
          customerId={customer.id}
          initial={{
            name: customer.name ?? '',
            location: customer.location ?? '',
            notes: customer.notes ?? '',
            tags: customer.tags,
          }}
        />

        {/* KPIs */}
        <section className="rounded-lg border border-paper-2 bg-white p-5">
          <h2
            className="font-display font-extrabold uppercase text-[16px] mb-3 pb-3 border-b border-paper-2"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Activité
          </h2>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Devis" value={customer.totalQuotes} />
            <Stat label="Clics WhatsApp" value={customer.totalClicks} />
            <Stat label="Gagnés" value={customer.quotes.filter((q) => q.status === 'won').length} />
          </div>
        </section>
      </div>

      {/* Devis */}
      <section className="mt-6 rounded-lg border border-paper-2 bg-white">
        <div className="px-5 py-4 border-b border-paper-2">
          <h2
            className="font-display font-extrabold uppercase text-[16px]"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Devis ({customer.quotes.length})
          </h2>
        </div>
        {customer.quotes.length > 0 ? (
          <table className="min-w-full text-sm">
            <thead className="bg-paper">
              <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
                <th className="px-5 py-2.5">Réf</th>
                <th className="px-5 py-2.5">Lieu</th>
                <th className="px-5 py-2.5">Statut</th>
                <th className="px-5 py-2.5">Date</th>
                <th className="px-5 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-2">
              {customer.quotes.map((q) => (
                <tr key={q.id} className="hover:bg-paper/40 transition-colors">
                  <td className="px-5 py-3 font-mono text-[12px]">{q.publicRef}</td>
                  <td className="px-5 py-3 text-steel">{q.location}</td>
                  <td className="px-5 py-3">
                    <span className="ck-tag">{STATUS_LABEL[q.status] ?? q.status}</span>
                  </td>
                  <td className="px-5 py-3 text-steel text-[13px]">
                    {q.sentAt.toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/devis/${q.id}`}
                      className="text-ocre-deep font-semibold text-[13px] hover:underline"
                    >
                      Voir →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="px-5 py-8 text-center text-steel">Pas encore de devis.</p>
        )}
      </section>

      {/* Timeline événements */}
      <section className="mt-6 rounded-lg border border-paper-2 bg-white">
        <div className="px-5 py-4 border-b border-paper-2">
          <h2
            className="font-display font-extrabold uppercase text-[16px]"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Timeline ({customer.whatsappEvents.length} évén. récents)
          </h2>
        </div>
        {customer.whatsappEvents.length > 0 ? (
          <ol className="divide-y divide-paper-2">
            {customer.whatsappEvents.map((e) => (
              <li key={e.id} className="flex items-baseline gap-4 px-5 py-3 text-[14px]">
                <span className="font-mono text-[11px] text-steel whitespace-nowrap">
                  {e.createdAt.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                </span>
                <span className="ck-tag whitespace-nowrap">
                  {CONTEXT_LABELS[e.context] ?? e.context}
                </span>
                {e.product ? (
                  <Link
                    href={`/admin/produits/${e.product.id}`}
                    className="text-charcoal font-medium hover:text-ocre-deep transition-colors truncate"
                  >
                    {e.product.name}
                  </Link>
                ) : (
                  <span className="text-steel italic">—</span>
                )}
              </li>
            ))}
          </ol>
        ) : (
          <p className="px-5 py-8 text-center text-steel">Aucun événement.</p>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-paper p-3">
      <p className="font-mono text-[10px] uppercase tracking-wider text-steel">{label}</p>
      <p
        className="mt-1 font-display font-extrabold text-[24px] leading-none"
        style={{ fontStretch: '75%' }}
      >
        {value}
      </p>
    </div>
  );
}
