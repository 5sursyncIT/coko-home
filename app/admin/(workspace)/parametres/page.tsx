import { getSiteSettings } from '@/lib/site-settings';
import { getEffectivePaymentDisplay, maskKey } from '@/lib/payment/config';
import { SettingsForm } from './settings-form';
import { PaymentSettingsForm } from './payment-settings-form';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const [settings, payment] = await Promise.all([getSiteSettings(), getEffectivePaymentDisplay()]);

  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{'// Configuration'}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">
        Paramètres du site.
      </h1>
      <p className="mt-2 text-[14px] text-steel">
        Ces valeurs sont utilisées par les pages publiques et le moteur de paiement.
      </p>

      <div className="mt-8 space-y-10">
        <section>
          <h2 className="ck-display text-[20px] sm:text-[22px] text-charcoal mb-4">Site public.</h2>
          <SettingsForm initial={settings} />
        </section>

        <section>
          <h2 className="ck-display text-[20px] sm:text-[22px] text-charcoal mb-4">
            Paiement (PayTech).
          </h2>
          <PaymentSettingsForm
            initial={{
              maskedApiKey: maskKey(payment.apiKey),
              maskedApiSecret: maskKey(payment.apiSecret),
              hasApiKey: Boolean(payment.apiKey),
              hasApiSecret: Boolean(payment.apiSecret),
              keySource: payment.source.apiKey,
              secretSource: payment.source.apiSecret,
              mode: payment.mode,
              targetPayment: payment.targetPayment,
            }}
          />
        </section>
      </div>
    </div>
  );
}
