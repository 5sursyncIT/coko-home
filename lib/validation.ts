import { z } from 'zod';

export const SenegalPhone = z.string().regex(/^\+221[0-9]{9}$/, {
  message: 'Format attendu : +221XXXXXXXXX',
});

export const WhatsappContext = z.enum(['product', 'quote', 'header', 'floating', 'footer']);

export const TrackClickInput = z.object({
  context: WhatsappContext,
  productId: z.string().uuid().optional(),
});

export const QuoteItem = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive().max(9999),
});

export const CreateQuoteInput = z
  .object({
    customerName: z.string().min(2).max(120),
    phone: SenegalPhone,
    location: z.string().min(2).max(200),
    message: z.string().max(1000).optional().nullable(),
    items: z.array(QuoteItem).max(30).default([]),
  })
  .refine((v) => v.items.length > 0 || (v.message && v.message.trim().length >= 2), {
    message: 'Décrivez votre besoin ou ajoutez au moins un produit.',
    path: ['message'],
  });
export type CreateQuoteInput = z.infer<typeof CreateQuoteInput>;

export const LoginInput = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

export const ProductImageInput = z.object({
  url: z
    .string()
    .min(1)
    .refine(
      (v) => /^https?:\/\//.test(v) || v.startsWith('/'),
      'URL absolue (https) ou chemin relatif (/...) attendu.',
    ),
  alt: z.string().max(200).optional(),
  sort: z.number().int().optional(),
});

export const ProductSpecPair = z.tuple([
  z.string().min(1).max(40),
  z.string().min(1).max(120),
]);

export const ProductMetadata = z.object({
  dim: z.string().max(60).optional().nullable(),
  unit: z.string().max(20).optional().nullable(),
  specs: z.array(ProductSpecPair).max(20).default([]),
});

export const AdminProductInput = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug : minuscules, chiffres, tirets uniquement').min(3).max(120),
  sku: z.string().max(40).optional().nullable(),
  name: z.string().min(2).max(200),
  description: z.string().min(2).max(10000),
  priceXof: z.number().int().min(0).nullable(),
  stock: z.number().int().min(0),
  stockThreshold: z.number().int().min(0),
  categoryId: z.string().uuid(),
  originCountry: z.string().max(60).optional().nullable(),
  images: z.array(ProductImageInput).max(8),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  metadata: ProductMetadata,
});
export type AdminProductInput = z.infer<typeof AdminProductInput>;

export const QuoteStatusInput = z.object({
  status: z.enum(['sent', 'responded', 'won', 'lost']),
});

export const AdminCategoryInput = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug : minuscules, chiffres, tirets uniquement').min(2).max(60),
  name: z.string().min(2).max(80),
  description: z.string().max(500).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999),
});
export type AdminCategoryInput = z.infer<typeof AdminCategoryInput>;

export const AdminCategoryReorderInput = z.object({
  order: z.array(z.string().uuid()).min(1).max(100),
});
export type AdminCategoryReorderInput = z.infer<typeof AdminCategoryReorderInput>;

export const AdminCustomerInput = z.object({
  name: z.string().max(120).optional().nullable(),
  location: z.string().max(200).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  tags: z.array(z.string().min(1).max(40)).max(20).optional(),
});
export type AdminCustomerInput = z.infer<typeof AdminCustomerInput>;

export const AdminUserCreateInput = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(200),
  role: z.enum(['admin', 'editor']),
});
export type AdminUserCreateInput = z.infer<typeof AdminUserCreateInput>;

export const AdminUserPatchInput = z.object({
  role: z.enum(['admin', 'editor']).optional(),
  password: z.string().min(8).max(200).optional(),
  disabled: z.boolean().optional(),
});
export type AdminUserPatchInput = z.infer<typeof AdminUserPatchInput>;

/**
 * Update partiel des paramètres paiement.
 * Si une clé est absente / vide, la valeur en base n'est PAS écrasée.
 */
export const PaymentSettingsPatchInput = z.object({
  paytechApiKey: z.string().min(8).max(200).optional(),
  paytechApiSecret: z.string().min(8).max(200).optional(),
  paytechMode: z.enum(['test', 'prod']).optional(),
  paytechTargetPayment: z.string().max(200).optional(),
});
export type PaymentSettingsPatchInput = z.infer<typeof PaymentSettingsPatchInput>;

export const PaymentLinkGenerateInput = z.object({
  amountXof: z.number().int().min(100).max(50_000_000),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});
export type PaymentLinkGenerateInput = z.infer<typeof PaymentLinkGenerateInput>;
