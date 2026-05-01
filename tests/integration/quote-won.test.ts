import { describe, it, expect, beforeAll, vi } from 'vitest';

const { mockState } = vi.hoisted(() => ({
  mockState: { sessionId: '__test_won_default' },
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (mockState.sessionId ? { value: mockState.sessionId } : undefined),
    set: () => {},
  }),
}));

import { POST as postQuote } from '@/app/api/quotes/route';
import { PATCH } from '@/app/api/admin/quotes/[id]/route';
import { prisma } from '@/lib/db';
import { testPhone, TEST_SLUG_PREFIX } from '../setup';

const INITIAL_STOCK = 10;

describe('PATCH /api/admin/quotes/[id] — won transition', () => {
  let productId: string;
  let categoryId: string;

  beforeAll(async () => {
    const cat = await prisma.category.findFirst();
    if (!cat) throw new Error('Run `pnpm prisma db seed` first.');
    categoryId = cat.id;
  });

  async function setupProduct() {
    const product = await prisma.product.upsert({
      where: { slug: `${TEST_SLUG_PREFIX}won_product` },
      create: {
        slug: `${TEST_SLUG_PREFIX}won_product`,
        name: 'Test won',
        description: 'd',
        priceXof: 1000,
        stock: INITIAL_STOCK,
        categoryId,
        isPublished: true,
        images: [],
        metadata: {},
      },
      update: { stock: INITIAL_STOCK },
    });
    productId = product.id;
  }

  async function createQuote(quantity: number, phoneSuffix: string): Promise<string> {
    mockState.sessionId = `__test_won_${phoneSuffix}`;
    const req = new Request('http://localhost/api/quotes', {
      method: 'POST',
      body: JSON.stringify({
        customerName: 'Test',
        phone: testPhone(phoneSuffix),
        location: 'Dakar',
        items: [{ productId, quantity }],
      }),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
    const res = await postQuote(req);
    const data = await res.json();
    return data.data.quoteId as string;
  }

  async function patchStatus(quoteId: string, status: string) {
    const req = new Request(`http://localhost/api/admin/quotes/${quoteId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
    return PATCH(req, { params: Promise.resolve({ id: quoteId }) });
  }

  it('decrements stock atomically, creates a confirmed reservation, closes the quote', async () => {
    await setupProduct();
    const quoteId = await createQuote(3, '20');

    const respondedRes = await patchStatus(quoteId, 'responded');
    expect(respondedRes.status).toBe(200);

    const wonRes = await patchStatus(quoteId, 'won');
    expect(wonRes.status).toBe(200);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product!.stock).toBe(INITIAL_STOCK - 3);

    const reservation = await prisma.stockReservation.findFirst({
      where: { quoteId, status: 'confirmed' },
    });
    expect(reservation).toBeTruthy();
    expect(reservation!.quantity).toBe(3);
    expect(reservation!.productId).toBe(productId);

    const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
    expect(quote!.status).toBe('won');
    expect(quote!.closedAt).not.toBeNull();
  });

  it('rolls back on insufficient stock — no decrement, no reservation, status unchanged', async () => {
    await setupProduct();
    const quoteId = await createQuote(INITIAL_STOCK + 5, '21');

    await patchStatus(quoteId, 'responded');
    const res = await patchStatus(quoteId, 'won');

    expect(res.status).toBe(422);
    const data = await res.json();
    expect(data.error.code).toBe('stock_error');
    expect(data.error.message).toContain('Stock insuffisant');

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product!.stock).toBe(INITIAL_STOCK);

    const reservations = await prisma.stockReservation.findMany({ where: { quoteId } });
    expect(reservations).toHaveLength(0);

    const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
    expect(quote!.status).toBe('responded');
    expect(quote!.closedAt).toBeNull();
  });

  it('responded → lost sets closedAt without touching stock', async () => {
    await setupProduct();
    const quoteId = await createQuote(2, '22');

    await patchStatus(quoteId, 'responded');
    const res = await patchStatus(quoteId, 'lost');
    expect(res.status).toBe(200);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    expect(product!.stock).toBe(INITIAL_STOCK);

    const quote = await prisma.quote.findUnique({ where: { id: quoteId } });
    expect(quote!.status).toBe('lost');
    expect(quote!.closedAt).not.toBeNull();
  });

  it('rejects invalid status', async () => {
    await setupProduct();
    const quoteId = await createQuote(1, '23');
    const req = new Request(`http://localhost/api/admin/quotes/${quoteId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'archived' }),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
    const res = await PATCH(req, { params: Promise.resolve({ id: quoteId }) });
    expect(res.status).toBe(422);
  });

  it('returns 404 for unknown quote id', async () => {
    const req = new Request('http://localhost/api/admin/quotes/00000000-0000-0000-0000-000000000000', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'responded' }),
      headers: { 'content-type': 'application/json' },
    }) as unknown as import('next/server').NextRequest;
    const res = await PATCH(req, {
      params: Promise.resolve({ id: '00000000-0000-0000-0000-000000000000' }),
    });
    expect(res.status).toBe(404);
  });
});
