import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { CatalogueLayout } from '@/components/catalogue-layout';
import { CARD_SELECT } from '@/lib/product-card-props';
import { readParams, buildWhere, buildOrderBy } from '@/lib/catalogue-query';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ categorie: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { categorie } = await params;
  const category = await prisma.category.findUnique({ where: { slug: categorie } });
  if (!category) return {};
  return {
    title: `${category.name} au Sénégal`,
    description:
      category.description ??
      `Notre sélection de ${category.name.toLowerCase()} importés directement.`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { categorie } = await params;
  const filterParams = readParams(await searchParams);

  const category = await prisma.category.findUnique({ where: { slug: categorie } });
  if (!category) notFound();

  const [products, originsRaw] = await Promise.all([
    prisma.product.findMany({
      where: buildWhere(filterParams, { categorySlug: categorie }),
      orderBy: buildOrderBy(filterParams),
      select: CARD_SELECT,
    }),
    prisma.product.groupBy({
      by: ['originCountry'],
      where: { isPublished: true, originCountry: { not: null }, category: { slug: categorie } },
      _count: { _all: true },
    }),
  ]);

  const origins = originsRaw
    .filter((o): o is { originCountry: string; _count: { _all: number } } => o.originCountry !== null)
    .map((o) => ({ name: o.originCountry, count: o._count._all }))
    .sort((a, b) => b.count - a.count);

  return (
    <CatalogueLayout
      title={category.name}
      products={products}
      origins={origins}
      params={filterParams}
      basePath={`/catalogue/${categorie}`}
      breadcrumb={[
        { label: 'Accueil', href: '/' },
        { label: 'Catalogue', href: '/catalogue' },
        { label: category.name },
      ]}
    />
  );
}
