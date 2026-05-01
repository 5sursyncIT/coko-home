import Link from 'next/link';
import Image from 'next/image';
import { StockBadge } from './stock-badge';
import { ProductWhatsAppButton } from './product-whatsapp-button';
import { WhatsappIcon } from './icons';
import { formatXof } from '@/lib/format';
import type { ProductImage } from '@/lib/product-image';

interface Product {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  priceXof: number | null;
  stock: number;
  stockThreshold: number;
  originCountry: string | null;
  images: ProductImage[];
  dim?: string;
  unit?: string;
}

export function ProductCard({ product }: { product: Product }) {
  const cover = product.images[0];
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-paper-2 bg-white transition hover:-translate-y-0.5 hover:border-charcoal hover:shadow-[0_14px_30px_-12px_rgba(14,14,14,0.18)]">
      <Link
        href={`/produits/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-paper-2"
      >
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt ?? product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[10px] uppercase text-steel tracking-widest">
            [ {product.sku ?? 'IMG'} ]
          </span>
        )}
        <span className="absolute top-3 left-3">
          <StockBadge stock={product.stock} threshold={product.stockThreshold} />
        </span>
        {product.originCountry && (
          <span className="absolute top-3 right-3 ck-tag ck-tag-import">{product.originCountry}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex justify-between font-mono text-[10px] uppercase text-steel tracking-wider mb-1.5">
          <span>{product.sku}</span>
          {product.dim && <span>{product.dim}</span>}
        </div>
        <Link
          href={`/produits/${product.slug}`}
          className="font-semibold text-[15px] leading-snug text-charcoal min-h-[40px] line-clamp-2 hover:text-ocre transition-colors"
        >
          {product.name}
        </Link>
        <div className="mt-2.5 mb-3 font-display font-extrabold text-[22px] leading-none" style={{ fontStretch: '75%' }}>
          {product.priceXof !== null ? formatXof(product.priceXof) : 'Sur devis'}
          {product.unit && (
            <span className="ml-1 text-xs font-medium text-steel">{product.unit}</span>
          )}
        </div>
        <ProductWhatsAppButton
          product={product}
          className="inline-flex w-full items-center justify-center gap-2 h-10 rounded bg-whatsapp px-3 text-sm font-bold text-white hover:bg-[#1ebe5d] transition-colors"
        >
          <WhatsappIcon size={16} />
          Commander
        </ProductWhatsAppButton>
      </div>
    </article>
  );
}
