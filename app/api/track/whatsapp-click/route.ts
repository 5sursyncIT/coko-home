import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getOrCreateSessionId } from '@/lib/session';
import { TrackClickInput } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  const parsed = TrackClickInput.safeParse(raw);
  if (!parsed.success) return new NextResponse(null, { status: 422 });

  const sessionId = await getOrCreateSessionId();

  void prisma.whatsappEvent
    .create({
      data: {
        productId: parsed.data.productId ?? null,
        sessionId,
        context: parsed.data.context,
        userAgent: req.headers.get('user-agent'),
        ipCountry: req.headers.get('cf-ipcountry'),
        referrer: req.headers.get('referer'),
      },
    })
    .catch(err => {
      // L'ingestion ne doit pas faire échouer la redirection client.
      console.error('whatsapp_events insert failed', err);
    });

  return new NextResponse(null, { status: 204 });
}
