'use client';

import { useCallback, useState } from 'react';
import { MinusIcon, PlusIcon, WhatsappIcon } from './icons';
import { useCart } from '@/lib/use-cart';
import { formatXof } from '@/lib/format';

const PHONE = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ?? '';

interface Product {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  priceXof: number | null;
  unit?: string | null;
}

export function ProductActions({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add } = useCart();

  const total =
    product.priceXof !== null ? formatXof(product.priceXof * qty) : 'Sur devis';

  const message = [
    'Bonjour, je commande :',
    '',
    `📦 ${product.name}${product.sku ? ` (${product.sku})` : ''}`,
    `× ${qty}${product.unit ? ` ${product.unit}` : ''}`,
    product.priceXof !== null
      ? `🏷️ Total : ${formatXof(product.priceXof * qty)}`
      : '🏷️ Sur devis',
  ].join('\n');

  const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;

  const onClickWA = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
      const body = new Blob(
        [JSON.stringify({ context: 'product', productId: product.id })],
        { type: 'application/json' },
      );
      navigator.sendBeacon('/api/track/whatsapp-click', body);
    }
  }, [product.id]);

  const addToQuote = useCallback(() => {
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      quantity: qty,
      sku: product.sku,
      priceXof: product.priceXof,
      unit: product.unit ?? null,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }, [add, product, qty]);

  return (
    <>
      <div className="mt-6">
        <div className="font-mono text-[11px] uppercase tracking-wider text-steel mb-1.5">
          Quantité
        </div>
        <div className="inline-flex items-center gap-2.5 bg-white border-[1.5px] border-paper-3 rounded-lg p-1">
          <button
            type="button"
            onClick={() => setQty(Math.max(1, qty - 1))}
            className="w-10 h-10 flex items-center justify-center hover:bg-paper-2 rounded transition-colors"
            aria-label="Diminuer la quantité"
          >
            <MinusIcon size={16} />
          </button>
          <span className="font-mono min-w-[40px] text-center font-semibold">{qty}</span>
          <button
            type="button"
            onClick={() => setQty(qty + 1)}
            className="w-10 h-10 flex items-center justify-center hover:bg-paper-2 rounded transition-colors"
            aria-label="Augmenter la quantité"
          >
            <PlusIcon size={16} />
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
        <a
          href={url}
          onClick={onClickWA}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 h-14 px-6 rounded bg-whatsapp text-white font-bold text-base hover:bg-[#1ebe5d] transition-colors"
        >
          <WhatsappIcon size={18} />
          Commander · {total}
        </a>
        <button
          type="button"
          onClick={addToQuote}
          className="inline-flex items-center justify-center gap-2 h-14 px-6 rounded border-[1.5px] border-charcoal text-charcoal font-semibold text-base hover:bg-charcoal hover:text-paper transition-colors"
        >
          <PlusIcon size={18} />
          {added ? 'Ajouté !' : 'Devis'}
        </button>
      </div>
    </>
  );
}
