import { prisma } from '@/lib/db';
import type { PaytechConfig } from './paytech';

const SETTINGS_KEY = 'payment';

interface PaymentSettings {
  paytechApiKey?: string;
  paytechApiSecret?: string;
  paytechMode?: 'test' | 'prod';
  paytechTargetPayment?: string;
}

/**
 * Lit la config PayTech.
 *
 * Priorité : DB (table site_settings, key='payment') → .env → null si rien de configuré.
 *
 * Stocker les clés en DB permet à l'admin de les changer via l'UI sans redéploiement.
 * Les variables `.env` restent supportées comme fallback pour le bootstrap initial.
 */
export async function getPaytechConfig(): Promise<PaytechConfig | null> {
  const dbRow = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  const dbConfig = (dbRow?.value ?? {}) as PaymentSettings;

  const apiKey = dbConfig.paytechApiKey || process.env.PAYTECH_API_KEY || '';
  const apiSecret = dbConfig.paytechApiSecret || process.env.PAYTECH_API_SECRET || '';
  const modeRaw = dbConfig.paytechMode || process.env.PAYTECH_MODE || 'test';
  const mode: 'test' | 'prod' = modeRaw === 'prod' ? 'prod' : 'test';

  if (!apiKey || !apiSecret) return null;
  return { apiKey, apiSecret, mode };
}

export async function getPaymentSettingsRaw(): Promise<PaymentSettings> {
  const dbRow = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  return (dbRow?.value ?? {}) as PaymentSettings;
}

/**
 * Vue affichage admin : DB en priorité, .env en fallback. Permet à l'admin de voir
 * les clés effectivement utilisées même si elles n'ont pas encore été promues en DB.
 */
export async function getEffectivePaymentDisplay(): Promise<{
  apiKey: string;
  apiSecret: string;
  mode: 'test' | 'prod';
  targetPayment: string;
  source: { apiKey: 'db' | 'env' | 'none'; apiSecret: 'db' | 'env' | 'none' };
}> {
  const db = await getPaymentSettingsRaw();
  const apiKey = db.paytechApiKey || process.env.PAYTECH_API_KEY || '';
  const apiSecret = db.paytechApiSecret || process.env.PAYTECH_API_SECRET || '';
  const modeRaw = db.paytechMode || process.env.PAYTECH_MODE || 'test';
  return {
    apiKey,
    apiSecret,
    mode: modeRaw === 'prod' ? 'prod' : 'test',
    targetPayment: db.paytechTargetPayment ?? '',
    source: {
      apiKey: db.paytechApiKey ? 'db' : process.env.PAYTECH_API_KEY ? 'env' : 'none',
      apiSecret: db.paytechApiSecret ? 'db' : process.env.PAYTECH_API_SECRET ? 'env' : 'none',
    },
  };
}

export async function savePaymentSettings(settings: PaymentSettings): Promise<void> {
  // Sérialise/déserialise pour obtenir un objet plat compatible Prisma.JsonValue.
  const value = JSON.parse(JSON.stringify(settings));
  await prisma.siteSetting.upsert({
    where: { key: SETTINGS_KEY },
    create: { key: SETTINGS_KEY, value },
    update: { value },
  });
}

/** Masque une clé pour affichage : ne montre que les 4 derniers caractères. */
export function maskKey(k: string | null | undefined): string {
  if (!k || k.length < 8) return '';
  return `••••••••${k.slice(-4)}`;
}
