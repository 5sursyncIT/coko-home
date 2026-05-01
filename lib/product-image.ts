import type { Prisma } from '@prisma/client';

export interface ProductImage {
  url: string;
  alt?: string;
  sort?: number;
}

export function parseImages(raw: Prisma.JsonValue): ProductImage[] {
  if (!Array.isArray(raw)) return [];
  const out: ProductImage[] = [];
  for (const entry of raw) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const o = entry as Record<string, unknown>;
      if (typeof o.url === 'string') {
        out.push({
          url: o.url,
          alt: typeof o.alt === 'string' ? o.alt : undefined,
          sort: typeof o.sort === 'number' ? o.sort : undefined,
        });
      }
    }
  }
  return out.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}
