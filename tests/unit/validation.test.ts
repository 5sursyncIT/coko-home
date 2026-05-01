import { describe, it, expect } from 'vitest';
import {
  CreateQuoteInput,
  AdminProductInput,
  ProductImageInput,
  SenegalPhone,
  TrackClickInput,
  LoginInput,
  QuoteStatusInput,
} from '@/lib/validation';

describe('SenegalPhone', () => {
  it('accepts valid format', () => {
    expect(SenegalPhone.safeParse('+221770111222').success).toBe(true);
  });

  it.each(['770111222', '+33170111222', 'not-a-phone', ''])(
    'rejects %s',
    (v) => {
      expect(SenegalPhone.safeParse(v).success).toBe(false);
    },
  );
});

describe('CreateQuoteInput', () => {
  const valid = {
    customerName: 'Aïssa Diop',
    phone: '+221770111222',
    location: 'Dakar',
    items: [{ productId: '00000000-0000-0000-0000-000000000000', quantity: 2 }],
  };

  it('accepts a valid payload', () => {
    expect(CreateQuoteInput.safeParse(valid).success).toBe(true);
  });

  it('rejects empty items without a message', () => {
    expect(
      CreateQuoteInput.safeParse({ ...valid, items: [] }).success,
    ).toBe(false);
  });

  it('accepts empty items when a message is provided', () => {
    expect(
      CreateQuoteInput.safeParse({
        ...valid,
        items: [],
        message: 'Besoin de 4 portes intérieures, format standard.',
      }).success,
    ).toBe(true);
  });

  it('rejects > 30 items', () => {
    const items = Array.from({ length: 31 }, () => valid.items[0]);
    expect(CreateQuoteInput.safeParse({ ...valid, items }).success).toBe(false);
  });

  it('rejects negative quantity', () => {
    expect(
      CreateQuoteInput.safeParse({
        ...valid,
        items: [{ productId: valid.items[0]!.productId, quantity: -1 }],
      }).success,
    ).toBe(false);
  });

  it('rejects 1-char name', () => {
    expect(CreateQuoteInput.safeParse({ ...valid, customerName: 'A' }).success).toBe(
      false,
    );
  });

  it('rejects non-uuid productId', () => {
    expect(
      CreateQuoteInput.safeParse({
        ...valid,
        items: [{ productId: 'not-uuid', quantity: 1 }],
      }).success,
    ).toBe(false);
  });
});

describe('ProductImageInput', () => {
  it('accepts https URL', () => {
    expect(
      ProductImageInput.safeParse({ url: 'https://example.com/img.webp' }).success,
    ).toBe(true);
  });

  it('accepts http URL', () => {
    expect(
      ProductImageInput.safeParse({ url: 'http://localhost/img.png' }).success,
    ).toBe(true);
  });

  it('accepts relative path /...', () => {
    expect(
      ProductImageInput.safeParse({ url: '/uploads/products/abc.webp' }).success,
    ).toBe(true);
  });

  it.each(['javascript:alert(1)', 'data:image/png;base64,xx', 'ftp://x', ''])(
    'rejects %s',
    (url) => {
      expect(ProductImageInput.safeParse({ url }).success).toBe(false);
    },
  );
});

describe('AdminProductInput', () => {
  const valid = {
    slug: 'test-product',
    name: 'Test',
    description: 'description longue',
    priceXof: 1000,
    stock: 5,
    stockThreshold: 2,
    categoryId: '00000000-0000-0000-0000-000000000000',
    images: [],
    isPublished: false,
    isFeatured: false,
    metadata: {},
  };

  it('accepts valid input', () => {
    expect(AdminProductInput.safeParse(valid).success).toBe(true);
  });

  it('rejects uppercase slug', () => {
    expect(
      AdminProductInput.safeParse({ ...valid, slug: 'Test-Product' }).success,
    ).toBe(false);
  });

  it('rejects negative price', () => {
    expect(AdminProductInput.safeParse({ ...valid, priceXof: -1 }).success).toBe(
      false,
    );
  });

  it('accepts null price ("Sur devis")', () => {
    expect(AdminProductInput.safeParse({ ...valid, priceXof: null }).success).toBe(
      true,
    );
  });

  it('rejects > 8 images', () => {
    const images = Array.from({ length: 9 }, (_, i) => ({
      url: `https://x/${i}`,
    }));
    expect(AdminProductInput.safeParse({ ...valid, images }).success).toBe(false);
  });

  it('rejects negative stock', () => {
    expect(AdminProductInput.safeParse({ ...valid, stock: -1 }).success).toBe(false);
  });
});

describe('TrackClickInput', () => {
  it.each(['product', 'quote', 'header', 'floating', 'footer'] as const)(
    'accepts context=%s',
    (context) => {
      expect(TrackClickInput.safeParse({ context }).success).toBe(true);
    },
  );

  it('rejects unknown context', () => {
    expect(TrackClickInput.safeParse({ context: 'whatever' }).success).toBe(false);
  });

  it('accepts optional productId UUID', () => {
    expect(
      TrackClickInput.safeParse({
        context: 'product',
        productId: '00000000-0000-0000-0000-000000000000',
      }).success,
    ).toBe(true);
  });
});

describe('LoginInput', () => {
  it('accepts valid email + password', () => {
    expect(
      LoginInput.safeParse({ email: 'a@b.com', password: 'longenough' }).success,
    ).toBe(true);
  });

  it('rejects bad email', () => {
    expect(LoginInput.safeParse({ email: 'no-at', password: 'longenough' }).success).toBe(
      false,
    );
  });

  it('rejects short password', () => {
    expect(LoginInput.safeParse({ email: 'a@b.com', password: 'short' }).success).toBe(
      false,
    );
  });
});

describe('QuoteStatusInput', () => {
  it.each(['sent', 'responded', 'won', 'lost'] as const)('accepts %s', (s) => {
    expect(QuoteStatusInput.safeParse({ status: s }).success).toBe(true);
  });

  it('rejects unknown status', () => {
    expect(QuoteStatusInput.safeParse({ status: 'archived' }).success).toBe(false);
  });
});
