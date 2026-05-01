import { NextRequest, NextResponse } from 'next/server';
import { saveSiteSettings, SiteSettingsSchema } from '@/lib/site-settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = SiteSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_input', message: parsed.error.issues[0]?.message },
      },
      { status: 422 },
    );
  }
  await saveSiteSettings(parsed.data);
  return NextResponse.json({ ok: true });
}
