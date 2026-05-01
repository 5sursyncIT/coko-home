import { describe, it, expect } from 'vitest';
import { readParams, buildWhere, buildOrderBy } from '@/lib/catalogue-query';

describe('readParams', () => {
  it('extracts string values', () => {
    expect(readParams({ cat: 'portes', tri: 'prix-asc' })).toEqual({
      cat: 'portes',
      minPrix: undefined,
      maxPrix: undefined,
      dispo: undefined,
      tri: 'prix-asc',
      origine: undefined,
      q: undefined,
    });
  });

  it('takes the first value when array', () => {
    expect(readParams({ cat: ['portes', 'fenetres'] }).cat).toBe('portes');
  });

  it('handles undefined input', () => {
    expect(readParams(undefined)).toEqual({
      cat: undefined,
      minPrix: undefined,
      maxPrix: undefined,
      dispo: undefined,
      tri: undefined,
      origine: undefined,
      q: undefined,
    });
  });

  it('extracts origine and q', () => {
    expect(readParams({ origine: 'Italie', q: 'porte' })).toMatchObject({
      origine: 'Italie',
      q: 'porte',
    });
  });

  it('treats undefined entries as undefined', () => {
    expect(readParams({ cat: undefined }).cat).toBeUndefined();
  });
});

describe('buildWhere', () => {
  it('always filters isPublished', () => {
    expect(buildWhere({}).isPublished).toBe(true);
  });

  it('filters by category slug from params', () => {
    expect(buildWhere({ cat: 'portes' }).category).toEqual({ slug: 'portes' });
  });

  it('forces categorySlug from options over params.cat', () => {
    const w = buildWhere({ cat: 'fenetres' }, { categorySlug: 'portes' });
    expect(w.category).toEqual({ slug: 'portes' });
  });

  it('parses min/max price', () => {
    expect(buildWhere({ minPrix: '100', maxPrix: '5000' }).priceXof).toEqual({
      gte: 100,
      lte: 5000,
    });
  });

  it('handles only minPrix', () => {
    expect(buildWhere({ minPrix: '500' }).priceXof).toEqual({ gte: 500 });
  });

  it('ignores non-numeric prices', () => {
    expect(buildWhere({ minPrix: 'abc', maxPrix: 'xyz' }).priceXof).toBeUndefined();
  });

  it('ignores negative prices', () => {
    expect(buildWhere({ minPrix: '-100' }).priceXof).toBeUndefined();
  });

  it('filters dispo=available', () => {
    expect(buildWhere({ dispo: 'available' }).stock).toEqual({ gt: 0 });
  });

  it('filters dispo=rupture', () => {
    expect(buildWhere({ dispo: 'rupture' }).stock).toEqual({ lte: 0 });
  });

  it('ignores unknown dispo value', () => {
    expect(buildWhere({ dispo: 'whatever' }).stock).toBeUndefined();
  });

  it('filters by origine when provided', () => {
    expect(buildWhere({ origine: 'Italie' }).originCountry).toBe('Italie');
  });

  it('ignores empty origine', () => {
    expect(buildWhere({ origine: '   ' }).originCountry).toBeUndefined();
  });

  it('builds insensitive OR for q across name and sku', () => {
    expect(buildWhere({ q: 'mar' }).OR).toEqual([
      { name: { contains: 'mar', mode: 'insensitive' } },
      { sku: { contains: 'mar', mode: 'insensitive' } },
    ]);
  });

  it('skips OR when q is whitespace', () => {
    expect(buildWhere({ q: '   ' }).OR).toBeUndefined();
  });
});

describe('buildOrderBy', () => {
  it('defaults to createdAt desc', () => {
    expect(buildOrderBy({})).toEqual({ createdAt: 'desc' });
  });

  it('handles tri=prix-asc with nulls last', () => {
    expect(buildOrderBy({ tri: 'prix-asc' })).toEqual({
      priceXof: { sort: 'asc', nulls: 'last' },
    });
  });

  it('handles tri=prix-desc with nulls last', () => {
    expect(buildOrderBy({ tri: 'prix-desc' })).toEqual({
      priceXof: { sort: 'desc', nulls: 'last' },
    });
  });

  it('falls back on unknown tri', () => {
    expect(buildOrderBy({ tri: 'random' })).toEqual({ createdAt: 'desc' });
  });
});
