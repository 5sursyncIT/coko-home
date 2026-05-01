import { NextRequest, NextResponse } from 'next/server';
import { PaymentSettingsPatchInput } from '@/lib/validation';
import { getPaymentSettingsRaw, savePaymentSettings } from '@/lib/payment/config';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * PATCH partiel : seules les clés fournies (et non vides) sont écrasées.
 * Les autres champs préservent leur valeur en DB.
 */
export async function PATCH(req: NextRequest) {
  const raw = await req.json().catch(() => null);
  const parsed = PaymentSettingsPatchInput.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: 'invalid_input', message: parsed.error.issues[0]?.message },
      },
      { status: 422 },
    );
  }
  const current = await getPaymentSettingsRaw();
  const next = { ...current };
  const d = parsed.data;
  if (d.paytechApiKey) next.paytechApiKey = d.paytechApiKey;
  if (d.paytechApiSecret) next.paytechApiSecret = d.paytechApiSecret;
  if (d.paytechMode) next.paytechMode = d.paytechMode;
  if (d.paytechTargetPayment !== undefined) {
    next.paytechTargetPayment = d.paytechTargetPayment.trim() || undefined;
  }
  await savePaymentSettings(next);
  return NextResponse.json({ ok: true });
}
