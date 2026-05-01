'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Prisma } from '@prisma/client';
import { toast } from 'sonner';
import { StockBadge } from '@/components/stock-badge';
import { Button } from '@/components/admin/form';
import { priceOrQuote } from '@/lib/format';
import { parseImages } from '@/lib/product-image';

interface Product {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  priceXof: number | null;
  stock: number;
  stockThreshold: number;
  categoryName: string;
  images: Prisma.JsonValue;
  isPublished: boolean;
  isFeatured: boolean;
}

type BulkAction = 'publish' | 'unpublish' | 'feature' | 'unfeature';

export function ProductsTable({ products }: { products: Product[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [, startTransition] = useTransition();
  const [pending, setPending] = useState(false);

  const allSelected = products.length > 0 && selected.size === products.length;
  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(products.map((p) => p.id)));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const runBulk = async (action: BulkAction) => {
    if (selected.size === 0) return;
    setPending(true);
    try {
      const res = await fetch('/api/admin/products/bulk', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selected), action }),
      });
      const data = await res.json();
      if (!data.ok) {
        toast.error(data.error?.message ?? 'Échec');
        return;
      }
      toast.success(`${data.data?.updated ?? 0} produit(s) mis à jour`);
      setSelected(new Set());
      startTransition(() => router.refresh());
    } finally {
      setPending(false);
    }
  };

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-paper-2 bg-white p-12 text-center text-steel">
        Aucun produit ne correspond.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-charcoal px-4 py-2.5 text-paper">
          <span className="font-mono text-[12px]">
            {selected.size} sélectionné{selected.size > 1 ? 's' : ''}
          </span>
          <div className="flex gap-2 ml-auto">
            <Button
              type="button"
              size="sm"
              onClick={() => runBulk('publish')}
              disabled={pending}
              className="bg-whatsapp hover:bg-[#1ebe5d]"
            >
              Publier
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => runBulk('unpublish')}
              disabled={pending}
              className="border-paper-3 text-paper hover:bg-paper/10 hover:text-paper"
            >
              Dépublier
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => runBulk('feature')}
              disabled={pending}
              className="border-paper-3 text-paper hover:bg-paper/10 hover:text-paper"
            >
              Mettre en vedette
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => runBulk('unfeature')}
              disabled={pending}
              className="border-paper-3 text-paper hover:bg-paper/10 hover:text-paper"
            >
              Retirer vedette
            </Button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-paper-2 bg-white">
        <table className="min-w-full text-sm">
          <thead className="border-b border-paper-2 bg-paper">
            <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="h-4 w-4 accent-ocre-deep"
                  aria-label="Tout sélectionner"
                />
              </th>
              <th className="px-4 py-3">Produit</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Prix</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-2">
            {products.map((p) => {
              const cover = parseImages(p.images)[0];
              const isSel = selected.has(p.id);
              return (
                <tr
                  key={p.id}
                  className={isSel ? 'bg-ocre-soft/40' : 'hover:bg-paper/40 transition-colors'}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() => toggle(p.id)}
                      className="h-4 w-4 accent-ocre-deep"
                      aria-label={`Sélectionner ${p.name}`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded bg-paper-2 shrink-0">
                        {cover && (
                          <Image src={cover.url} alt="" fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-charcoal truncate">{p.name}</div>
                        {p.sku && (
                          <div className="font-mono text-[11px] text-steel">{p.sku}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-steel">{p.categoryName}</td>
                  <td className="px-4 py-3 whitespace-nowrap font-medium">
                    {priceOrQuote(p.priceXof)}
                  </td>
                  <td className="px-4 py-3">
                    <StockBadge stock={p.stock} threshold={p.stockThreshold} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {p.isPublished ? (
                        <span className="ck-tag ck-tag-stock w-fit">● Publié</span>
                      ) : (
                        <span className="ck-tag w-fit">Brouillon</span>
                      )}
                      {p.isFeatured && (
                        <span className="ck-tag ck-tag-import w-fit">Vedette</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/produits/${p.id}`}
                      className="text-ocre-deep font-semibold text-[13px] hover:underline"
                    >
                      Modifier
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
