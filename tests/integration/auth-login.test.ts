import { describe, it, expect, beforeAll, vi } from 'vitest';

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => {},
  }),
}));

import { POST } from '@/app/api/auth/login/route';
import { prisma } from '@/lib/db';

const ADMIN_EMAIL = 'admin@coko-home.sn';
const ADMIN_PASSWORD = 'changeme123';

describe('POST /api/auth/login', () => {
  beforeAll(async () => {
    const exists = await prisma.adminUser.findUnique({ where: { email: ADMIN_EMAIL } });
    if (!exists) {
      throw new Error(
        `Seed admin missing — run \`pnpm prisma db seed\` first.`,
      );
    }
  });

  function buildReq(body: unknown) {
    return new Request('http://localhost/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
  }

  it('returns 200 + sets coko_admin cookie on valid credentials', async () => {
    const res = await POST(
      buildReq({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    );
    expect(res.status).toBe(200);
    const cookie = res.headers.get('set-cookie');
    expect(cookie).toMatch(/coko_admin=/);
    expect(cookie?.toLowerCase()).toContain('httponly');
    expect(cookie?.toLowerCase()).toContain('samesite=lax');
  });

  it('rejects wrong password', async () => {
    const res = await POST(
      buildReq({ email: ADMIN_EMAIL, password: 'wrongpassword12345' }),
    );
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error.code).toBe('invalid_credentials');
  });

  it('rejects unknown email', async () => {
    const res = await POST(
      buildReq({ email: 'nobody@coko-home.sn', password: 'whatever123' }),
    );
    expect(res.status).toBe(401);
  });

  it('rejects malformed input (Zod 422)', async () => {
    const res = await POST(buildReq({ email: 'not-an-email' }));
    expect(res.status).toBe(422);
  });
});
