'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { ProductImage } from '@/lib/product-image';

interface Props {
  images: ProductImage[];
  productName: string;
  sku?: string | null;
  origin?: string | null;
}

export function ProductGallery({ images, productName, sku, origin }: Props) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];

  return (
    <div>
      <div className="relative h-[420px] sm:h-[500px] rounded-lg bg-paper-2 overflow-hidden">
        {main ? (
          <Image
            src={main.url}
            alt={main.alt ?? productName}
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            priority
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase text-steel tracking-wider">
            [ {sku ?? 'PRODUIT'} · IMAGE {active + 1}/{images.length || 1} ]
          </span>
        )}
        {origin && (
          <span className="absolute top-4 left-4 ck-tag ck-tag-import">
            IMPORTÉ · {origin.toUpperCase()}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {images.slice(0, 4).map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-20 rounded overflow-hidden border-2 ${
                i === active ? 'border-charcoal' : 'border-transparent'
              }`}
              aria-label={`Image ${i + 1}`}
            >
              <Image
                src={img.url}
                alt={img.alt ?? `${productName} ${i + 1}`}
                fill
                sizes="20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
