import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  sent: { label: 'Reçu', cls: 'bg-blue-100 text-blue-800' },
  responded: { label: 'Répondu', cls: 'bg-amber-100 text-amber-800' },
  won: { label: 'Gagné', cls: 'bg-emerald-100 text-emerald-800' },
  lost: { label: 'Perdu', cls: 'bg-paper-2 text-graphite' },
};

const STATUS_FILTERS = [
  { value: '', label: 'Tous' },
  { value: 'sent', label: 'Reçus' },
  { value: 'responded', label: 'Répondus' },
  { value: 'won', label: 'Gagnés' },
  { value: 'lost', label: 'Perdus' },
];

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminDevisPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const status = typeof sp.status === 'string' ? sp.status : '';

  const where: Prisma.QuoteWhereInput = {};
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { publicRef: { contains: q, mode: 'insensitive' } },
      { customer: { name: { contains: q, mode: 'insensitive' } } },
      { customer: { phoneE164: { contains: q } } },
      { location: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [quotes, statusCounts] = await Promise.all([
    prisma.quote.findMany({
      where,
      orderBy: { sentAt: 'desc' },
      include: { customer: true },
    }),
    prisma.quote.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ]);

  const counts = Object.fromEntries(statusCounts.map((s) => [s.status, s._count._all]));
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{'// Pipeline'}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">Devis.</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((f) => {
          const count = f.value ? (counts[f.value] ?? 0) : totalCount;
          const active = status === f.value;
          return (
            <Link
              key={f.value}
              href={f.value ? `/admin/devis?status=${f.value}` : '/admin/devis'}
              className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[13px] font-semibold transition-colors ${
                active
                  ? 'bg-charcoal text-paper'
                  : 'bg-white border border-paper-2 text-charcoal hover:border-ocre-deep'
              }`}
            >
              {f.label}
              <span
                className={`font-mono text-[11px] ${
                  active ? 'text-paper/60' : 'text-steel'
                }`}
              >
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      <form method="get" action="/admin/devis" className="mt-4 flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher : référence, nom, téléphone, lieu…"
          className="h-10 px-3.5 rounded-lg border-[1.5px] border-paper-3 bg-white text-[14px] focus:border-ocre-deep outline-none flex-1 max-w-[480px]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-charcoal text-white font-semibold text-[13px] hover:bg-graphite transition-colors"
        >
          Filtrer
        </button>
      </form>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-steel">
        {quotes.length} DEVIS
      </p>

      <div className="mt-3 overflow-hidden rounded-lg border border-paper-2 bg-white">
        <table className="min-w-full text-sm">
          <thead className="border-b border-paper-2 bg-paper">
            <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
              <th className="px-4 py-3">Réf</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Lieu</th>
              <th className="px-4 py-3 text-right">Articles</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Reçu</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-2">
            {quotes.map((qq) => {
              const m = STATUS_MAP[qq.status] ?? { label: qq.status, cls: 'bg-paper-2' };
              const itemsArr = Array.isArray(qq.items) ? qq.items : [];
              return (
                <tr key={qq.id} className="hover:bg-paper/40 transition-colors">
                  <td className="px-4 py-3 font-mono text-[12px]">{qq.publicRef}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-charcoal">{qq.customer.name ?? '—'}</div>
                    <div className="font-mono text-[11px] text-steel">
                      {qq.customer.phoneE164}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-steel">{qq.location}</td>
                  <td className="px-4 py-3 text-right font-mono text-[13px]">
                    {itemsArr.length}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${m.cls}`}
                    >
                      {m.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-steel whitespace-nowrap text-[13px]">
                    {qq.sentAt.toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/devis/${qq.id}`}
                      className="text-ocre-deep font-semibold text-[13px] hover:underline"
                    >
                      Voir →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {quotes.length === 0 && (
          <p className="p-12 text-center text-steel">Aucun devis ne correspond.</p>
        )}
      </div>
    </div>
  );
}
