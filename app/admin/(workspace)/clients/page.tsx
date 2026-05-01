import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { formatSenegalPhone } from '@/lib/whatsapp';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminClientsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const filter = typeof sp.filter === 'string' ? sp.filter : '';

  const where: Prisma.CustomerWhereInput = {};
  if (q) {
    where.OR = [
      { phoneE164: { contains: q } },
      { name: { contains: q, mode: 'insensitive' } },
      { location: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (filter === 'recurring') where.totalQuotes = { gte: 2 };

  const customers = await prisma.customer.findMany({
    where,
    orderBy: { lastSeenAt: 'desc' },
    take: 200,
  });

  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{'// CRM'}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">Clients.</h1>
      <p className="mt-2 text-[14px] text-steel">
        Identifiés par numéro WhatsApp. Récurrence + clics calculés automatiquement.
      </p>

      <form method="get" action="/admin/clients" className="mt-6 flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher : nom, téléphone, lieu…"
          className="h-10 px-3.5 rounded-lg border-[1.5px] border-paper-3 bg-white text-[14px] focus:border-ocre-deep outline-none flex-1 min-w-[240px]"
        />
        <select
          name="filter"
          defaultValue={filter}
          className="h-10 px-3 pr-8 rounded-lg border-[1.5px] border-paper-3 bg-white text-[14px] focus:border-ocre-deep outline-none"
        >
          <option value="">Tous</option>
          <option value="recurring">Récurrents (2+ devis)</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-charcoal text-white font-semibold text-[13px] hover:bg-graphite transition-colors"
        >
          Filtrer
        </button>
      </form>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-steel">
        {customers.length} CLIENT{customers.length > 1 ? 'S' : ''}
      </p>

      <div className="mt-3 overflow-hidden rounded-lg border border-paper-2 bg-white">
        <table className="min-w-full text-sm">
          <thead className="border-b border-paper-2 bg-paper">
            <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
              <th className="px-4 py-3">Téléphone</th>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Lieu</th>
              <th className="px-4 py-3 text-right">Devis</th>
              <th className="px-4 py-3 text-right">Clics</th>
              <th className="px-4 py-3">Dernière visite</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-2">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-paper/40 transition-colors">
                <td className="px-4 py-3 font-mono text-[12px]">
                  {formatSenegalPhone(c.phoneE164)}
                </td>
                <td className="px-4 py-3 font-semibold">{c.name ?? '—'}</td>
                <td className="px-4 py-3 text-steel">{c.location ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  {c.totalQuotes >= 2 ? (
                    <span className="inline-flex items-center justify-center min-w-[28px] rounded bg-ocre-deep px-1.5 py-0.5 text-[11px] font-bold text-white">
                      {c.totalQuotes}
                    </span>
                  ) : (
                    <span className="font-mono">{c.totalQuotes}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono">{c.totalClicks}</td>
                <td className="px-4 py-3 text-steel whitespace-nowrap text-[13px]">
                  {c.lastSeenAt.toLocaleDateString('fr-FR')}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/clients/${c.id}`}
                    className="text-ocre-deep font-semibold text-[13px] hover:underline"
                  >
                    Voir →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers.length === 0 && (
          <p className="p-12 text-center text-steel">Aucun client.</p>
        )}
      </div>
    </div>
  );
}
