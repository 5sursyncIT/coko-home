import Link from 'next/link';
import { ProductCard } from './product-card';
import { CatalogueFilters } from './catalogue-filters';
import { CatalogueSort } from './catalogue-sort';
import { SearchIcon } from './icons';
import { toCardProduct } from '@/lib/product-card-props';
import type { CatalogueFilterParams } from '@/lib/catalogue-query';
import type { Prisma } from '@prisma/client';

interface CardSource {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  priceXof: number | null;
  stock: number;
  stockThreshold: number;
  originCountry: string | null;
  images: Prisma.JsonValue;
  metadata: Prisma.JsonValue;
}

interface Props {
  title: string;
  products: CardSource[];
  categories?: { slug: string; name: string; count: number }[];
  origins?: { name: string; count: number }[];
  totalCount?: number;
  params: CatalogueFilterParams;
  basePath: string;
  breadcrumb?: { label: string; href?: string }[];
}

export function CatalogueLayout({
  title,
  products,
  categories,
  origins,
  totalCount,
  params,
  basePath,
  breadcrumb,
}: Props) {
  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-8 grid gap-8 lg:grid-cols-[240px_1fr] items-start">
      <CatalogueFilters
        categories={categories}
        origins={origins}
        totalCount={totalCount}
        basePath={basePath}
        current={params}
      />
      <main className="min-w-0">
        {breadcrumb && (
          <nav className="font-mono text-[11px] uppercase tracking-wider text-steel mb-3">
            {breadcrumb.map((b, i) => (
              <span key={`${b.label}-${i}`}>
                {b.href ? (
                  <Link href={b.href} className="hover:text-ocre">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-charcoal">{b.label}</span>
                )}
                {i < breadcrumb.length - 1 && <span className="mx-2 text-paper-3">/</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="ck-eyebrow text-ocre">{'// Catalogue'}</div>
        <h1 className="ck-display mt-1.5 text-[36px] sm:text-[44px] text-charcoal">{title}</h1>

        <form method="get" action={basePath} className="mt-6 flex gap-2.5">
          {Object.entries(params).map(([k, v]) =>
            k !== 'q' && v ? <input key={k} type="hidden" name={k} value={v} /> : null,
          )}
          <label className="relative flex-1">
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" />
            <input
              type="search"
              name="q"
              defaultValue={params.q ?? ''}
              placeholder="Rechercher une référence…"
              className="w-full h-10 pl-10 pr-3.5 border-[1.5px] border-paper-2 rounded bg-paper text-sm focus:border-charcoal focus:bg-white outline-none"
            />
          </label>
        </form>

        <div className="mt-5 flex justify-between items-center pb-5 mb-5 border-b border-paper-2">
          <span className="font-mono text-xs uppercase tracking-wider text-steel">
            {products.length} RÉF.
          </span>
          <CatalogueSort basePath={basePath} params={{ ...params }} />
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-[18px]">
            {products.map((p) => (
              <ProductCard key={p.id} product={toCardProduct(p)} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-steel">
            <div className="ck-eyebrow">{'// Aucun résultat'}</div>
            <p className="mt-2 text-sm">Essayez d&apos;élargir vos filtres.</p>
            <Link href={basePath} className="mt-4 inline-block text-sm text-ocre hover:underline">
              Réinitialiser
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
