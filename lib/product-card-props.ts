import type { Prisma } from '@prisma/client';
import { parseImages } from './product-image';
import { readDisplay } from './product-display';

interface CardSource {
  id: string;
  slug: string;
  sku: string | null;
  name: string;
  priceXof: number | null;
  stock: number;
  stockThreshold: number;
  originCountry: string | null;
  images: Prisma.JsonValue;
  metadata: Prisma.JsonValue;
}

export function toCardProduct(p: CardSource) {
  const display = readDisplay(p.metadata);
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    priceXof: p.priceXof,
    stock: p.stock,
    stockThreshold: p.stockThreshold,
    originCountry: p.originCountry,
    images: parseImages(p.images),
    dim: display.dim,
    unit: display.unit,
  };
}

export const CARD_SELECT = {
  id: true,
  slug: true,
  sku: true,
  name: true,
  priceXof: true,
  stock: true,
  stockThreshold: true,
  originCountry: true,
  images: true,
  metadata: true,
} as const satisfies Prisma.ProductSelect;
