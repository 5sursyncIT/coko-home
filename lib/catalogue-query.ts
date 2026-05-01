import type { Prisma } from '@prisma/client';

export interface CatalogueFilterParams {
  cat?: string;
  minPrix?: string;
  maxPrix?: string;
  dispo?: string;
  tri?: string;
  origine?: string;
  q?: string;
}

/** Normalise un searchParams Next.js (string | string[] | undefined) en valeurs simples. */
export function readParams(
  raw: { [key: string]: string | string[] | undefined } | undefined,
): CatalogueFilterParams {
  const s = (v: string | string[] | undefined): string | undefined =>
    typeof v === 'string' ? v : Array.isArray(v) ? v[0] : undefined;
  return {
    cat: s(raw?.cat),
    minPrix: s(raw?.minPrix),
    maxPrix: s(raw?.maxPrix),
    dispo: s(raw?.dispo),
    tri: s(raw?.tri),
    origine: s(raw?.origine),
    q: s(raw?.q),
  };
}

interface BuildOptions {
  /** Forcer une catégorie (page /catalogue/[categorie]). Ignore params.cat. */
  categorySlug?: string;
}

export function buildWhere(
  params: CatalogueFilterParams,
  opts: BuildOptions = {},
): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isPublished: true };

  const catSlug = opts.categorySlug ?? params.cat;
  if (catSlug) where.category = { slug: catSlug };

  const minP = params.minPrix ? Number(params.minPrix) : undefined;
  const maxP = params.maxPrix ? Number(params.maxPrix) : undefined;
  const priceFilter: Prisma.IntNullableFilter = {};
  if (minP !== undefined && Number.isFinite(minP) && minP >= 0) priceFilter.gte = minP;
  if (maxP !== undefined && Number.isFinite(maxP) && maxP >= 0) priceFilter.lte = maxP;
  if (Object.keys(priceFilter).length > 0) where.priceXof = priceFilter;

  if (params.dispo === 'available') where.stock = { gt: 0 };
  else if (params.dispo === 'rupture') where.stock = { lte: 0 };

  if (params.origine && params.origine.trim()) {
    where.originCountry = params.origine.trim();
  }

  const q = params.q?.trim();
  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
    ];
  }

  return where;
}

export function buildOrderBy(
  params: CatalogueFilterParams,
): Prisma.ProductOrderByWithRelationInput {
  switch (params.tri) {
    case 'prix-asc':
      return { priceXof: { sort: 'asc', nulls: 'last' } };
    case 'prix-desc':
      return { priceXof: { sort: 'desc', nulls: 'last' } };
    default:
      return { createdAt: 'desc' };
  }
}
