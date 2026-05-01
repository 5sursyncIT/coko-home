import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { CreateQuoteInput } from '@/lib/validation';
import { quoteMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import { generatePublicRef } from '@/lib/sluggen';
import { getOrCreateSessionId } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface QuoteItemSnapshot {
  productId: string;
  name: string;
  quantity: number;
  priceXofSnapshot: number | null;
}

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: 'invalid_json' } },
      { status: 400 },
    );
  }

  const parsed = CreateQuoteInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: 'invalid_input',
          message: 'Vérifiez les informations saisies.',
          issues: parsed.error.issues,
        },
      },
      { status: 422 },
    );
  }

  const { customerName, phone, location, message, items } = parsed.data;

  const products = await prisma.product.findMany({
    where: {
      id: { in: items.map((i) => i.productId) },
      isPublished: true,
    },
    select: { id: true, name: true, priceXof: true },
  });

  if (products.length !== items.length) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'product_unavailable', message: 'Certains produits ne sont plus disponibles.' },
      },
      { status: 422 },
    );
  }

  const itemsSnapshot: QuoteItemSnapshot[] = items.map((i) => {
    const p = products.find((p) => p.id === i.productId)!;
    return {
      productId: p.id,
      name: p.name,
      quantity: i.quantity,
      priceXofSnapshot: p.priceXof,
    };
  });

  const sessionId = await getOrCreateSessionId();
  const now = new Date();

  const customer = await prisma.customer.upsert({
    where: { phoneE164: phone },
    create: {
      phoneE164: phone,
      name: customerName,
      location,
      lastSeenAt: now,
      totalQuotes: 1,
    },
    update: {
      name: customerName,
      location,
      lastSeenAt: now,
      totalQuotes: { increment: 1 },
    },
  });

  const publicRef = generatePublicRef();
  const quote = await prisma.quote.create({
    data: {
      publicRef,
      customerId: customer.id,
      location,
      message: message ?? null,
      items: itemsSnapshot as unknown as Prisma.InputJsonValue,
    },
  });

  // Trace l'envoi du devis comme un click WhatsApp (context = quote).
  await prisma.whatsappEvent.create({
    data: {
      customerId: customer.id,
      sessionId,
      context: 'quote',
      productId: null,
    },
  });

  // Réconciliation : rattache les events anonymes de cette session au customer.
  await prisma.whatsappEvent.updateMany({
    where: { sessionId, customerId: null },
    data: { customerId: customer.id },
  });

  // Recalcule le compteur total_clicks (dénormalisé).
  const totalClicks = await prisma.whatsappEvent.count({
    where: { customerId: customer.id },
  });
  await prisma.customer.update({
    where: { id: customer.id },
    data: { totalClicks },
  });

  const whatsappUrl = buildWhatsAppUrl(
    quoteMessage({
      publicRef,
      location,
      message: message ?? null,
      items: itemsSnapshot.map((i) => ({ name: i.name, quantity: i.quantity })),
    }),
  );

  return NextResponse.json(
    {
      ok: true,
      data: { quoteId: quote.id, publicRef, whatsappUrl },
    },
    { status: 201 },
  );
}
