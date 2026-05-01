import Link from 'next/link';

interface Category {
  slug: string;
  name: string;
  count: number;
}

interface Props {
  /** Catégories disponibles avec leur compte. */
  categories?: Category[];
  /** URL cible (`/catalogue` ou `/catalogue/{slug}`). */
  basePath: string;
  /** Origines disponibles avec leur compte. */
  origins?: { name: string; count: number }[];
  /** Total de produits, si la liste de catégories est masquée (page catégorie). */
  totalCount?: number;
  current: {
    cat?: string;
    minPrix?: string;
    maxPrix?: string;
    dispo?: string;
    tri?: string;
    origine?: string;
    q?: string;
  };
}

function withParams(base: string, current: Props['current'], patch: Record<string, string | undefined>): string {
  const all = { ...current, ...patch };
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(all)) {
    if (v && String(v).trim()) usp.set(k, String(v));
  }
  const qs = usp.toString();
  return qs ? `${base}?${qs}` : base;
}

export function CatalogueFilters({ categories, origins, basePath, totalCount, current }: Props) {
  const filterItem = (label: string, count: number | undefined, href: string, active: boolean) => (
    <Link
      key={`${label}-${href}`}
      href={href}
      className={`flex justify-between items-center px-2.5 py-2 rounded text-[13px] font-medium transition-colors ${
        active
          ? 'bg-charcoal text-paper'
          : 'text-graphite hover:bg-paper-2'
      }`}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`font-mono text-[11px] ${active ? 'text-paper/60' : 'text-steel'}`}
        >
          {count}
        </span>
      )}
    </Link>
  );

  return (
    <aside className="bg-white border border-paper-2 rounded-lg p-5 lg:sticky lg:top-[100px]">
      {categories && (
        <>
          <h3
            className="font-display font-extrabold uppercase text-base mb-2.5"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Catégorie
          </h3>
          <div className="flex flex-col gap-1">
            {filterItem(
              'Toutes',
              totalCount,
              withParams(basePath, current, { cat: undefined }),
              !current.cat,
            )}
            {categories.map((c) =>
              filterItem(
                c.name,
                c.count,
                withParams(basePath, current, { cat: c.slug }),
                current.cat === c.slug,
              ),
            )}
          </div>
          <hr className="my-5 border-0 h-px bg-paper-3" />
        </>
      )}

      {origins && origins.length > 0 && (
        <>
          <h3
            className="font-display font-extrabold uppercase text-base mb-2.5"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Origine
          </h3>
          <div className="flex flex-col gap-1">
            {filterItem(
              'Toutes',
              undefined,
              withParams(basePath, current, { origine: undefined }),
              !current.origine,
            )}
            {origins.map((o) =>
              filterItem(
                o.name,
                o.count,
                withParams(basePath, current, { origine: o.name }),
                current.origine === o.name,
              ),
            )}
          </div>
          <hr className="my-5 border-0 h-px bg-paper-3" />
        </>
      )}

      <Link
        href={withParams(
          basePath,
          current,
          current.dispo === 'available' ? { dispo: undefined } : { dispo: 'available' },
        )}
        className="flex items-center gap-2.5 cursor-pointer text-[13px] font-medium select-none"
      >
        <span
          className={`inline-flex items-center justify-center w-4 h-4 rounded-sm border ${
            current.dispo === 'available'
              ? 'bg-ocre border-ocre text-white'
              : 'bg-white border-paper-3'
          }`}
          aria-hidden
        >
          {current.dispo === 'available' && (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          )}
        </span>
        En stock uniquement
      </Link>
    </aside>
  );
}
