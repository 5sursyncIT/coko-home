import { describe, it, expect, beforeAll, vi } from 'vitest';

const { mockState } = vi.hoisted(() => ({
  mockState: { sessionId: '__test_quotes_default' },
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (mockState.sessionId ? { value: mockState.sessionId } : undefined),
    set: () => {
      /* no-op */
    },
  }),
}));

import { POST } from '@/app/api/quotes/route';
import { prisma } from '@/lib/db';
import { testPhone, TEST_SLUG_PREFIX } from '../setup';

describe('POST /api/quotes', () => {
  let productId: string;
  let categoryId: string;

  beforeAll(async () => {
    const cat = await prisma.category.findFirst();
    if (!cat) {
      throw new Error('No categories found — run `pnpm prisma db seed` first.');
    }
    categoryId = cat.id;

    const product = await prisma.product.upsert({
      where: { slug: `${TEST_SLUG_PREFIX}quote_published` },
      create: {
        slug: `${TEST_SLUG_PREFIX}quote_published`,
        name: 'Test produit publié',
        description: 'description test',
        priceXof: 50000,
        stock: 10,
        categoryId,
        isPublished: true,
        images: [],
        metadata: {},
      },
      update: { isPublished: true, stock: 10 },
    });
    productId = product.id;
  });

  function buildReq(body: unknown) {
    return new Request('http://localhost/api/quotes', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
  }

  it('creates a quote, upserts the customer, returns publicRef + whatsappUrl', async () => {
    mockState.sessionId = '__test_quote_session_a';

    const res = await POST(
      buildReq({
        customerName: 'Aïssa Diop',
        phone: `${testPhone('01')}`,
        location: 'Dakar Yoff',
        message: 'Livraison sous 5 jours',
        items: [{ productId, quantity: 2 }],
      }),
    );

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.data.publicRef).toMatch(/^[A-Z0-9]{8}$/);
    expect(data.data.whatsappUrl).toContain('wa.me/');
    expect(data.data.whatsappUrl).toContain(encodeURIComponent('Aïssa').slice(0, 1)); // sanity

    const customer = await prisma.customer.findUnique({
      where: { phoneE164: `${testPhone('01')}` },
    });
    expect(customer).toBeTruthy();
    expect(customer!.name).toBe('Aïssa Diop');
    expect(customer!.location).toBe('Dakar Yoff');
    expect(customer!.totalQuotes).toBe(1);

    const quote = await prisma.quote.findFirst({
      where: { customerId: customer!.id },
    });
    expect(quote).toBeTruthy();
    expect(quote!.status).toBe('sent');
    expect(quote!.message).toBe('Livraison sous 5 jours');
    expect(Array.isArray(quote!.items)).toBe(true);
    expect((quote!.items as unknown as unknown[]).length).toBe(1);
  });

  it('increments totalQuotes on second quote with same phone', async () => {
    mockState.sessionId = '__test_quote_session_b';

    await POST(
      buildReq({
        customerName: 'Bob',
        phone: `${testPhone('02')}`,
        location: 'Saint-Louis',
        items: [{ productId, quantity: 1 }],
      }),
    );
    await POST(
      buildReq({
        customerName: 'Bob',
        phone: `${testPhone('02')}`,
        location: 'Saint-Louis',
        items: [{ productId, quantity: 3 }],
      }),
    );

    const customer = await prisma.customer.findUnique({
      where: { phoneE164: `${testPhone('02')}` },
    });
    expect(customer!.totalQuotes).toBe(2);

    const count = await prisma.quote.count({ where: { customerId: customer!.id } });
    expect(count).toBe(2);
  });

  it('reconciles previously anonymous events on the same session', async () => {
    mockState.sessionId = '__test_reconc_session';

    // Drop two anonymous events on this session.
    await prisma.whatsappEvent.createMany({
      data: [
        {
          sessionId: '__test_reconc_session',
          context: 'product',
          productId,
        },
        {
          sessionId: '__test_reconc_session',
          context: 'floating',
        },
      ],
    });

    const before = await prisma.whatsappEvent.findMany({
      where: { sessionId: '__test_reconc_session' },
    });
    expect(before.every((e) => e.customerId === null)).toBe(true);

    await POST(
      buildReq({
        customerName: 'Cécile',
        phone: `${testPhone('03')}`,
        location: 'Mbour',
        items: [{ productId, quantity: 1 }],
      }),
    );

    const after = await prisma.whatsappEvent.findMany({
      where: { sessionId: '__test_reconc_session' },
    });
    expect(after.every((e) => e.customerId !== null)).toBe(true);

    const customer = await prisma.customer.findUnique({
      where: { phoneE164: `${testPhone('03')}` },
    });
    expect(customer!.totalClicks).toBe(2);
  });

  it('rejects invalid phone format', async () => {
    const res = await POST(
      buildReq({
        customerName: 'Test',
        phone: '770111222', // missing +221
        location: 'Dakar',
        items: [{ productId, quantity: 1 }],
      }),
    );
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error.code).toBe('invalid_input');
  });

  it('rejects an unpublished product', async () => {
    const draft = await prisma.product.upsert({
      where: { slug: `${TEST_SLUG_PREFIX}quote_draft` },
      create: {
        slug: `${TEST_SLUG_PREFIX}quote_draft`,
        name: 'Draft',
        description: 'd',
        stock: 0,
        categoryId,
        isPublished: false,
        images: [],
        metadata: {},
      },
      update: { isPublished: false },
    });

    const res = await POST(
      buildReq({
        customerName: 'Test',
        phone: `${testPhone('04')}`,
        location: 'Dakar',
        items: [{ productId: draft.id, quantity: 1 }],
      }),
    );
    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error.code).toBe('product_unavailable');
  });
});
