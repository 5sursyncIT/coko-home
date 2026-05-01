import { prisma } from '@/lib/db';
import { CatalogueLayout } from '@/components/catalogue-layout';
import { CARD_SELECT } from '@/lib/product-card-props';
import { readParams, buildWhere, buildOrderBy } from '@/lib/catalogue-query';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Catalogue',
  description:
    "Tous nos matériaux de second œuvre disponibles : portes, fenêtres, carrelage, sanitaires.",
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CataloguePage({ searchParams }: PageProps) {
  const params = readParams(await searchParams);

  const [products, categoriesRaw, originsRaw, totalCount] = await Promise.all([
    prisma.product.findMany({
      where: buildWhere(params),
      orderBy: buildOrderBy(params),
      select: CARD_SELECT,
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: { where: { isPublished: true } } } } },
    }),
    prisma.product.groupBy({
      by: ['originCountry'],
      where: { isPublished: true, originCountry: { not: null } },
      _count: { _all: true },
    }),
    prisma.product.count({ where: { isPublished: true } }),
  ]);

  const categories = categoriesRaw.map((c) => ({
    slug: c.slug,
    name: c.name,
    count: c._count.products,
  }));
  const origins = originsRaw
    .filter((o): o is { originCountry: string; _count: { _all: number } } => o.originCountry !== null)
    .map((o) => ({ name: o.originCountry, count: o._count._all }))
    .sort((a, b) => b.count - a.count);

  return (
    <CatalogueLayout
      title="Tous les produits"
      products={products}
      categories={categories}
      origins={origins}
      totalCount={totalCount}
      params={params}
      basePath="/catalogue"
    />
  );
}
