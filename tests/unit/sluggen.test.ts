import { describe, it, expect } from 'vitest';
import { generatePublicRef } from '@/lib/sluggen';

describe('generatePublicRef', () => {
  it('returns 8 chars by default', () => {
    expect(generatePublicRef()).toHaveLength(8);
  });

  it('honors custom length', () => {
    expect(generatePublicRef(12)).toHaveLength(12);
  });

  it('uses only the safe alphabet (no 0, 1, I, O, L)', () => {
    const refs = Array.from({ length: 200 }, () => generatePublicRef());
    for (const r of refs) {
      expect(r).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/);
      expect(r).not.toMatch(/[01IO]/);
    }
  });

  it('produces near-zero collision rate', () => {
    const set = new Set(Array.from({ length: 1000 }, () => generatePublicRef()));
    expect(set.size).toBeGreaterThan(990);
  });
});
