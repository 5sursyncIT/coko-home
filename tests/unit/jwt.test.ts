import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { signAccessToken, verifyAccessToken } from '@/lib/jwt';

const ORIGINAL = process.env.JWT_SECRET;

describe('JWT', () => {
  beforeAll(() => {
    if (!ORIGINAL || ORIGINAL.length < 32) {
      process.env.JWT_SECRET = 'test-secret-32-chars-minimum-test-suite';
    }
  });

  afterAll(() => {
    if (ORIGINAL) process.env.JWT_SECRET = ORIGINAL;
  });

  it('signs and verifies a valid token round-trip', async () => {
    const token = await signAccessToken({
      sub: 'admin-id',
      email: 'admin@coko-home.sn',
      role: 'admin',
    });
    expect(token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);

    const payload = await verifyAccessToken(token);
    expect(payload).not.toBeNull();
    expect(payload!.sub).toBe('admin-id');
    expect(payload!.email).toBe('admin@coko-home.sn');
    expect(payload!.role).toBe('admin');
  });

  it('rejects a malformed token', async () => {
    expect(await verifyAccessToken('not.a.token')).toBeNull();
    expect(await verifyAccessToken('')).toBeNull();
  });

  it('rejects a token signed with a different secret', async () => {
    const original = process.env.JWT_SECRET!;
    const token = await signAccessToken({
      sub: '1',
      email: 'a@b.com',
      role: 'admin',
    });
    process.env.JWT_SECRET = 'different-secret-32-chars-minimum-other';
    const payload = await verifyAccessToken(token);
    expect(payload).toBeNull();
    process.env.JWT_SECRET = original;
  });

  it('throws on missing JWT_SECRET', async () => {
    const original = process.env.JWT_SECRET;
    delete process.env.JWT_SECRET;
    await expect(
      signAccessToken({ sub: '1', email: 'a@b.com', role: 'admin' }),
    ).rejects.toThrow(/JWT_SECRET/);
    process.env.JWT_SECRET = original;
  });

  it('throws on JWT_SECRET shorter than 32 chars', async () => {
    const original = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'too-short';
    await expect(
      signAccessToken({ sub: '1', email: 'a@b.com', role: 'admin' }),
    ).rejects.toThrow(/32/);
    process.env.JWT_SECRET = original;
  });
});
