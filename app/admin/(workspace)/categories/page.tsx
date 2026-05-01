import { prisma } from '@/lib/db';
import { CategoriesManager } from './categories-manager';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { products: true } } },
  });

  const data = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    sortOrder: c.sortOrder,
    productCount: c._count.products,
  }));

  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{'// Taxonomie'}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">Catégories.</h1>
      <p className="mt-2 text-[14px] text-steel">
        Réorganisez l&apos;ordre d&apos;affichage, modifiez ou ajoutez. Une catégorie ne peut être supprimée que si elle ne contient aucun produit.
      </p>

      <div className="mt-8">
        <CategoriesManager initial={data} />
      </div>
    </div>
  );
}
