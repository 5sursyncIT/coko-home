import { afterAll, beforeEach } from 'vitest';
import { prisma } from '@/lib/db';

// Préfixe choisi hors plages mobiles sénégalaises réelles (70/76/77/78) → pas de collision
// avec de vraies données. La regex `/^\+221[0-9]{9}$/` accepte quand même.
export const TEST_PHONE_PREFIX = '+221888';
export const TEST_SLUG_PREFIX = '__test_';
export const TEST_SESSION_PREFIX = '__test_';

/** Construit un téléphone de test avec un suffixe libre (zero-paddé sur 6 chiffres). */
export function testPhone(suffix: string | number): string {
  const padded = String(suffix).padStart(6, '0');
  return `${TEST_PHONE_PREFIX}${padded}`;
}

async function cleanupVolatile() {
  // Supprime tout sauf les produits de test (réutilisés via beforeAll + upsert).
  await prisma.stockReservation.deleteMany({
    where: {
      OR: [
        { customer: { phoneE164: { startsWith: TEST_PHONE_PREFIX } } },
        { product: { slug: { startsWith: TEST_SLUG_PREFIX } } },
      ],
    },
  });
  await prisma.quote.deleteMany({
    where: { customer: { phoneE164: { startsWith: TEST_PHONE_PREFIX } } },
  });
  await prisma.whatsappEvent.deleteMany({
    where: {
      OR: [
        { customer: { phoneE164: { startsWith: TEST_PHONE_PREFIX } } },
        { sessionId: { startsWith: TEST_SESSION_PREFIX } },
      ],
    },
  });
  await prisma.customer.deleteMany({
    where: { phoneE164: { startsWith: TEST_PHONE_PREFIX } },
  });
}

async function cleanupAll() {
  await cleanupVolatile();
  await prisma.product.deleteMany({
    where: { slug: { startsWith: TEST_SLUG_PREFIX } },
  });
}

beforeEach(async () => {
  await cleanupVolatile();
});

afterAll(async () => {
  await cleanupAll();
  await prisma.$disconnect();
});
