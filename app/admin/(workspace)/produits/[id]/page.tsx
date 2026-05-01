import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { ProductForm } from '../product-form';
import { parseImages } from '@/lib/product-image';
import { readDisplay } from '@/lib/product-display';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);
  if (!product) notFound();

  const display = readDisplay(product.metadata);

  return (
    <div>
      <Link
        href="/admin/produits"
        className="font-mono text-[11px] uppercase tracking-wider text-steel hover:text-ocre-deep transition-colors"
      >
        ← Retour aux produits
      </Link>
      <h1 className="ck-display mt-2 text-[28px] sm:text-[32px] text-charcoal">{product.name}</h1>
      <div className="mt-6">
        <ProductForm
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          initial={{
            id: product.id,
            slug: product.slug,
            sku: product.sku,
            name: product.name,
            description: product.description,
            priceXof: product.priceXof,
            stock: product.stock,
            stockThreshold: product.stockThreshold,
            categoryId: product.categoryId,
            originCountry: product.originCountry,
            images: parseImages(product.images),
            isPublished: product.isPublished,
            isFeatured: product.isFeatured,
            metadata: {
              dim: display.dim ?? null,
              unit: display.unit ?? null,
              specs: display.specs ?? [],
            },
          }}
        />
      </div>
    </div>
  );
}
