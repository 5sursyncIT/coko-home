'use client';

import { useCallback } from 'react';
import { productMessage } from '@/lib/whatsapp';

const PHONE = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ?? '';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? '';

interface Product {
  id: string;
  slug: string;
  name: string;
  priceXof: number | null;
}

interface Props {
  product: Product;
  className?: string;
  children: React.ReactNode;
}

export function ProductWhatsAppButton({ product, className, children }: Props) {
  const message = productMessage(product, SITE_URL);
  const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;

  const handleClick = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
      const body = new Blob(
        [JSON.stringify({ context: 'product', productId: product.id })],
        { type: 'application/json' },
      );
      navigator.sendBeacon('/api/track/whatsapp-click', body);
    }
  }, [product.id]);

  return (
    <a href={url} onClick={handleClick} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
