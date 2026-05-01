import type { Prisma } from '@prisma/client';

export interface ProductSpecs {
  dim?: string;
  unit?: string;
  specs?: Array<[string, string]>;
}

export function readDisplay(metadata: Prisma.JsonValue | null | undefined): ProductSpecs {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) return {};
  const m = metadata as Record<string, unknown>;
  return {
    dim: typeof m.dim === 'string' ? m.dim : undefined,
    unit: typeof m.unit === 'string' ? m.unit : undefined,
    specs: Array.isArray(m.specs)
      ? (m.specs as unknown[]).filter(
          (entry): entry is [string, string] =>
            Array.isArray(entry) &&
            entry.length === 2 &&
            typeof entry[0] === 'string' &&
            typeof entry[1] === 'string',
        )
      : undefined,
  };
}
