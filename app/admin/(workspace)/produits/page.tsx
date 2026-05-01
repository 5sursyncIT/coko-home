import Link from 'next/link';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { ProductsTable } from './products-table';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AdminProductsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const cat = typeof sp.cat === 'string' ? sp.cat : '';
  const status = typeof sp.status === 'string' ? sp.status : '';

  const where: Prisma.ProductWhereInput = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
      { slug: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (cat) where.category = { slug: cat };
  if (status === 'published') where.isPublished = true;
  else if (status === 'draft') where.isPublished = false;

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  const data = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    priceXof: p.priceXof,
    stock: p.stock,
    stockThreshold: p.stockThreshold,
    categoryName: p.category.name,
    images: p.images,
    isPublished: p.isPublished,
    isFeatured: p.isFeatured,
  }));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="ck-eyebrow text-ocre-deep">{'// Catalogue'}</div>
          <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">
            Produits.
          </h1>
        </div>
        <Link
          href="/admin/produits/nouveau"
          className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-lg bg-ocre-deep text-white font-semibold text-[14px] hover:bg-ocre transition-colors"
        >
          + Nouveau produit
        </Link>
      </div>

      <form
        method="get"
        action="/admin/produits"
        className="mt-6 flex flex-wrap gap-2 items-center"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher : nom, SKU, slug…"
          className="h-10 px-3.5 rounded-lg border-[1.5px] border-paper-3 bg-white text-[14px] focus:border-ocre-deep outline-none flex-1 min-w-[240px]"
        />
        <select
          name="cat"
          defaultValue={cat}
          className="h-10 px-3 pr-8 rounded-lg border-[1.5px] border-paper-3 bg-white text-[14px] focus:border-ocre-deep outline-none"
        >
          <option value="">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={status}
          className="h-10 px-3 pr-8 rounded-lg border-[1.5px] border-paper-3 bg-white text-[14px] focus:border-ocre-deep outline-none"
        >
          <option value="">Tous statuts</option>
          <option value="published">Publiés</option>
          <option value="draft">Brouillons</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-charcoal text-white font-semibold text-[13px] hover:bg-graphite transition-colors"
        >
          Filtrer
        </button>
        {(q || cat || status) && (
          <Link
            href="/admin/produits"
            className="inline-flex items-center justify-center h-10 px-3 rounded-lg border-[1.5px] border-paper-3 text-charcoal font-semibold text-[13px] hover:border-ocre-deep transition-colors"
          >
            Réinitialiser
          </Link>
        )}
      </form>

      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-steel">
        {data.length} RÉF.
      </p>

      <div className="mt-3">
        <ProductsTable products={data} />
      </div>
    </div>
  );
}
