import Link from 'next/link';
import { prisma } from '@/lib/db';
import { ProductForm } from '../product-form';

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });

  return (
    <div>
      <Link
        href="/admin/produits"
        className="font-mono text-[11px] uppercase tracking-wider text-steel hover:text-ocre-deep transition-colors"
      >
        ← Retour aux produits
      </Link>
      <h1 className="ck-display mt-2 text-[28px] sm:text-[32px] text-charcoal">Nouveau produit.</h1>
      <div className="mt-6">
        <ProductForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </div>
    </div>
  );
}
