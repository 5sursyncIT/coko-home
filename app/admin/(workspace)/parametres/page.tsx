import { getSiteSettings } from '@/lib/site-settings';
import { SettingsForm } from './settings-form';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{'// Configuration'}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">
        Paramètres du site.
      </h1>
      <p className="mt-2 text-[14px] text-steel">
        Ces valeurs sont utilisées par les pages publiques (header, footer, page contact, hero).
      </p>
      <div className="mt-8">
        <SettingsForm initial={settings} />
      </div>
    </div>
  );
}
