import Link from 'next/link';
import { prisma } from '@/lib/db';
import { ClicksChart } from '@/components/admin/clicks-chart';

const DAY_MS = 86_400_000;

interface DayRow {
  day: Date;
  count: bigint;
}
interface ContextRow {
  context: string;
  count: bigint;
}
interface ProductRow {
  id: string;
  name: string;
  slug: string;
  clicks: bigint;
}
interface CategoryRow {
  name: string;
  slug: string;
  clicks: bigint;
}
interface ConversionRow {
  quotes: bigint;
  events: bigint;
}

const CONTEXT_LABELS: Record<string, string> = {
  product: 'Fiche produit',
  quote: 'Devis',
  header: 'Header',
  floating: 'Bouton flottant',
  footer: 'Footer',
};

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  sent: { label: 'Reçu', cls: 'bg-blue-500' },
  responded: { label: 'Répondu', cls: 'bg-amber-500' },
  won: { label: 'Gagné', cls: 'bg-emerald-500' },
  lost: { label: 'Perdu', cls: 'bg-stone-500' },
};

function fillDays(rows: DayRow[], since: Date): { day: Date; count: number }[] {
  const map = new Map<string, number>();
  for (const r of rows) {
    const key = new Date(r.day).toISOString().slice(0, 10);
    map.set(key, Number(r.count));
  }
  const out: { day: Date; count: number }[] = [];
  const cursor = new Date(since);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    out.push({ day: new Date(cursor), count: map.get(key) ?? 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

export default async function MetriquesPage() {
  const since7d = new Date(Date.now() - 7 * DAY_MS);
  const since30d = new Date(Date.now() - 30 * DAY_MS);

  const [
    visitors7dRows,
    clicks7dRow,
    clicks30dRow,
    clicksByDayRows,
    clicksByContext7dRows,
    topProductsRows,
    topCategoriesRows,
    conversionRows,
    recurringCount,
    quotesByStatus,
    customerCount,
  ] = await Promise.all([
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(DISTINCT session_id) AS count
      FROM whatsapp_events
      WHERE created_at >= ${since7d}
    `,
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*) AS count
      FROM whatsapp_events
      WHERE created_at >= ${since7d}
    `,
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*) AS count
      FROM whatsapp_events
      WHERE created_at >= ${since30d}
    `,
    prisma.$queryRaw<DayRow[]>`
      SELECT DATE(created_at) AS day, COUNT(*) AS count
      FROM whatsapp_events
      WHERE created_at >= ${since30d}
      GROUP BY DATE(created_at)
      ORDER BY day ASC
    `,
    prisma.$queryRaw<ContextRow[]>`
      SELECT context, COUNT(*) AS count
      FROM whatsapp_events
      WHERE created_at >= ${since7d}
      GROUP BY context
      ORDER BY count DESC
    `,
    prisma.$queryRaw<ProductRow[]>`
      SELECT p.id, p.name, p.slug, COUNT(*) AS clicks
      FROM whatsapp_events e
      JOIN products p ON p.id = e.product_id
      WHERE e.created_at >= ${since30d} AND e.product_id IS NOT NULL
      GROUP BY p.id, p.name, p.slug
      ORDER BY clicks DESC
      LIMIT 10
    `,
    prisma.$queryRaw<CategoryRow[]>`
      SELECT c.name, c.slug, COUNT(*) AS clicks
      FROM whatsapp_events e
      JOIN products p ON p.id = e.product_id
      JOIN categories c ON c.id = p.category_id
      WHERE e.created_at >= ${since30d}
      GROUP BY c.id, c.name, c.slug
      ORDER BY clicks DESC
      LIMIT 5
    `,
    prisma.$queryRaw<ConversionRow[]>`
      SELECT
        (SELECT COUNT(*) FROM quotes WHERE sent_at >= ${since30d}) AS quotes,
        (SELECT COUNT(*) FROM whatsapp_events WHERE created_at >= ${since30d}) AS events
    `,
    prisma.customer.count({
      where: { OR: [{ totalQuotes: { gte: 2 } }, { totalClicks: { gte: 5 } }] },
    }),
    prisma.quote.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.customer.count(),
  ]);

  const visitors7d = Number(visitors7dRows[0]?.count ?? 0n);
  const clicks7d = Number(clicks7dRow[0]?.count ?? 0n);
  const clicks30d = Number(clicks30dRow[0]?.count ?? 0n);
  const conversionEvents = Number(conversionRows[0]?.events ?? 0n);
  const conversionQuotes = Number(conversionRows[0]?.quotes ?? 0n);
  const conversionRate =
    conversionEvents > 0 ? (conversionQuotes / conversionEvents) * 100 : 0;

  const filledDays = fillDays(clicksByDayRows, since30d);

  const totalQuotes = quotesByStatus.reduce((s, r) => s + r._count._all, 0);
  const recurringPct = customerCount > 0 ? (recurringCount / customerCount) * 100 : 0;

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Métriques</h1>
      <p className="mt-2 text-sm text-stone-600">
        Données collectées en temps réel à partir des événements WhatsApp et des devis.
      </p>

      {/* KPIs */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Kpi label="Visiteurs uniques 7j" value={visitors7d} />
        <Kpi label="Clics WhatsApp 7j" value={clicks7d} />
        <Kpi label="Clics WhatsApp 30j" value={clicks30d} />
        <Kpi label="Devis 30j" value={conversionQuotes} highlight={conversionQuotes > 0} />
        <Kpi
          label="Taux conversion 30j"
          value={`${conversionRate.toFixed(1)}%`}
          sub={`${conversionQuotes} devis / ${conversionEvents} clics`}
        />
        <Kpi
          label="Clients récurrents"
          value={recurringCount}
          sub={`${recurringPct.toFixed(0)}% de ${customerCount}`}
        />
      </div>

      {/* Time series */}
      <section className="mt-8 rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Clics WhatsApp — 30 derniers jours</h2>
        <div className="mt-4">
          <ClicksChart data={filledDays} />
        </div>
      </section>

      {/* Top products + categories */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Top 10 produits — 30 jours</h2>
          {topProductsRows.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">Aucun clic produit sur la période.</p>
          ) : (
            <ol className="mt-4 space-y-2">
              {topProductsRows.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link
                    href={`/produits/${p.slug}`}
                    className="line-clamp-1 flex-1 hover:text-primary"
                  >
                    {p.name}
                  </Link>
                  <span className="font-mono text-stone-700">{Number(p.clicks)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Top catégories — 30 jours</h2>
          {topCategoriesRows.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">Aucun clic produit sur la période.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {(() => {
                const max = Math.max(
                  ...topCategoriesRows.map((c) => Number(c.clicks)),
                  1,
                );
                return topCategoriesRows.map((c) => {
                  const n = Number(c.clicks);
                  return (
                    <li key={c.slug}>
                      <div className="flex items-center justify-between text-sm">
                        <Link
                          href={`/catalogue/${c.slug}`}
                          className="hover:text-primary"
                        >
                          {c.name}
                        </Link>
                        <span className="font-mono text-stone-700">{n}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${(n / max) * 100}%` }}
                        />
                      </div>
                    </li>
                  );
                });
              })()}
            </ol>
          )}
        </section>
      </div>

      {/* Clicks by context */}
      <section className="mt-8 rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Clics par contexte — 7 jours</h2>
        {clicksByContext7dRows.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">Aucun clic sur la période.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {(() => {
              const max = Math.max(
                ...clicksByContext7dRows.map((r) => Number(r.count)),
                1,
              );
              return clicksByContext7dRows.map((r) => {
                const n = Number(r.count);
                return (
                  <li key={r.context}>
                    <div className="flex items-center justify-between text-sm">
                      <span>{CONTEXT_LABELS[r.context] ?? r.context}</span>
                      <span className="font-mono text-stone-700">{n}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full bg-whatsapp"
                        style={{ width: `${(n / max) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              });
            })()}
          </ul>
        )}
      </section>

      {/* Quotes by status */}
      <section className="mt-8 rounded-lg border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Devis par statut</h2>
        {totalQuotes === 0 ? (
          <p className="mt-4 text-sm text-stone-500">Aucun devis pour le moment.</p>
        ) : (
          <div className="mt-4">
            <div className="flex h-3 overflow-hidden rounded-full bg-stone-100">
              {(['sent', 'responded', 'won', 'lost'] as const).map((status) => {
                const row = quotesByStatus.find((r) => r.status === status);
                const count = row?._count._all ?? 0;
                if (count === 0) return null;
                const pct = (count / totalQuotes) * 100;
                return (
                  <div
                    key={status}
                    className={STATUS_LABELS[status]?.cls ?? 'bg-stone-400'}
                    style={{ width: `${pct}%` }}
                    title={`${STATUS_LABELS[status]?.label}: ${count}`}
                  />
                );
              })}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {(['sent', 'responded', 'won', 'lost'] as const).map((status) => {
                const row = quotesByStatus.find((r) => r.status === status);
                const count = row?._count._all ?? 0;
                const meta = STATUS_LABELS[status]!;
                return (
                  <li key={status} className="flex items-center gap-2">
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${meta.cls}`}
                    />
                    <span className="text-stone-700">{meta.label}</span>
                    <span className="ml-auto font-mono text-stone-900">{count}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: number | string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border bg-white p-4 ${
        highlight ? 'border-emerald-400' : 'border-stone-200'
      }`}
    >
      <p className="text-sm text-stone-600">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-stone-500">{sub}</p>}
    </div>
  );
}
