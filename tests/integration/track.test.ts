import { describe, it, expect, beforeAll, vi } from 'vitest';

const { mockState } = vi.hoisted(() => ({
  mockState: { sessionId: '__test_track_default' },
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (mockState.sessionId ? { value: mockState.sessionId } : undefined),
    set: () => {},
  }),
}));

import { POST } from '@/app/api/track/whatsapp-click/route';
import { prisma } from '@/lib/db';
import { TEST_SLUG_PREFIX } from '../setup';

describe('POST /api/track/whatsapp-click', () => {
  let productId: string;

  beforeAll(async () => {
    const cat = await prisma.category.findFirst();
    if (!cat) throw new Error('Run seed first.');
    const product = await prisma.product.upsert({
      where: { slug: `${TEST_SLUG_PREFIX}track_product` },
      create: {
        slug: `${TEST_SLUG_PREFIX}track_product`,
        name: 'Test track',
        description: 'd',
        stock: 1,
        categoryId: cat.id,
        isPublished: true,
        images: [],
        metadata: {},
      },
      update: {},
    });
    productId = product.id;
  });

  function buildReq(body: unknown) {
    return new Request('http://localhost/api/track/whatsapp-click', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
  }

  it('returns 204 and inserts an event with the cookie session', async () => {
    mockState.sessionId = '__test_track_floating';
    const res = await POST(buildReq({ context: 'floating' }));
    expect(res.status).toBe(204);

    // Fire-and-forget insert — wait briefly for it to land.
    await new Promise((r) => setTimeout(r, 200));

    const event = await prisma.whatsappEvent.findFirst({
      where: { sessionId: '__test_track_floating' },
    });
    expect(event).toBeTruthy();
    expect(event!.context).toBe('floating');
    expect(event!.productId).toBeNull();
  });

  it('records productId for context=product', async () => {
    mockState.sessionId = '__test_track_product';
    const res = await POST(buildReq({ context: 'product', productId }));
    expect(res.status).toBe(204);

    await new Promise((r) => setTimeout(r, 200));

    const event = await prisma.whatsappEvent.findFirst({
      where: { sessionId: '__test_track_product' },
    });
    expect(event).toBeTruthy();
    expect(event!.context).toBe('product');
    expect(event!.productId).toBe(productId);
  });

  it('rejects invalid context', async () => {
    const res = await POST(buildReq({ context: 'invalid' }));
    expect(res.status).toBe(422);
  });

  it('rejects malformed JSON body', async () => {
    const req = new Request('http://localhost/api/track/whatsapp-click', {
      method: 'POST',
      body: 'not json',
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
