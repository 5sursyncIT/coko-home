import Link from 'next/link';
import { prisma } from '@/lib/db';
import { ArrowIcon } from '@/components/icons';

export default async function DashboardPage() {
  const [productCount, publishedCount, quoteCount, pendingQuotes, customerCount, clicks7d] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { isPublished: true } }),
      prisma.quote.count(),
      prisma.quote.count({ where: { status: 'sent' } }),
      prisma.customer.count(),
      prisma.whatsappEvent.count({
        where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 3600 * 1000) } },
      }),
    ]);

  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{"// Vue d'ensemble"}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">
        Tableau de bord.
      </h1>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Produits publiés" value={publishedCount} sub={`${productCount} au total`} />
        <Stat
          label="Devis en attente"
          value={pendingQuotes}
          sub={`${quoteCount} au total`}
          highlight={pendingQuotes > 0}
        />
        <Stat label="Clients" value={customerCount} />
        <Stat label="Clics WhatsApp (7j)" value={clicks7d} />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <ActionCard href="/admin/produits/nouveau" title="Ajouter un produit" sub="Créer une nouvelle fiche." />
        <ActionCard href="/admin/devis" title="Voir les devis" sub="Suivre les demandes WhatsApp." />
        <ActionCard href="/admin/categories" title="Gérer les catégories" sub="Réorganiser ou ajouter." />
        <ActionCard href="/admin/parametres" title="Paramètres du site" sub="Adresse, horaires, contact." />
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: number;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border bg-white p-5 transition-colors ${
        highlight ? 'border-ocre-deep' : 'border-paper-2'
      }`}
    >
      <p className="font-mono text-[11px] uppercase tracking-wider text-steel">{label}</p>
      <p
        className="mt-2 font-display font-extrabold text-[32px] leading-none"
        style={{ fontStretch: '75%' }}
      >
        {value}
      </p>
      {sub && <p className="mt-1.5 text-[12px] text-steel">{sub}</p>}
    </div>
  );
}

function ActionCard({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between rounded-lg border border-paper-2 bg-white p-5 transition-colors hover:border-ocre-deep"
    >
      <div>
        <p className="font-semibold text-charcoal">{title}</p>
        <p className="mt-1 text-[13px] text-steel">{sub}</p>
      </div>
      <span className="text-steel transition-colors group-hover:text-ocre-deep">
        <ArrowIcon size={18} />
      </span>
    </Link>
  );
}
