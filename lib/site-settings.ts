import { z } from 'zod';
import { prisma } from './db';

export const SiteSettingsSchema = z.object({
  contactPhone: z.string().min(2).max(40),
  contactWhatsapp: z.string().min(2).max(40),
  contactAddress: z.string().min(2).max(200),
  contactCity: z.string().min(2).max(80),
  hoursWeekday: z.string().min(1).max(40),
  hoursSaturday: z.string().min(1).max(40),
  hoursSunday: z.string().min(1).max(40),
  heroEyebrow: z.string().max(80),
  heroTitle: z.string().min(2).max(200),
  heroSubtitle: z.string().min(2).max(400),
  utilityBarBadge: z.string().max(80),
});
export type SiteSettings = z.infer<typeof SiteSettingsSchema>;

const DEFAULTS: SiteSettings = {
  contactPhone: '+221 33 824 00 00',
  contactWhatsapp: '+221 77 000 00 00',
  contactAddress: 'Sacré-Cœur 3, Villa N°8412',
  contactCity: 'Dakar, Sénégal',
  hoursWeekday: '08:30 – 18:30',
  hoursSaturday: '09:00 – 16:00',
  hoursSunday: 'Fermé',
  heroEyebrow: '// COKO·HOME — DAKAR · SÉNÉGAL',
  // Multi-ligne via `\n` — la dernière ligne est rendue en accent ocre.
  heroTitle: 'Améliorer.\nOptimiser.\nSublimer.',
  heroSubtitle:
    'Portes, fenêtres, carrelage, sanitaires. Importation directe Turquie · Italie · Espagne · Chine. Au meilleur prix.',
  utilityBarBadge: '// IMPORTATION DIRECTE',
};

const SETTINGS_KEY = 'site';

/** Load all site settings, merged with defaults. Cached per request via React. */
export async function getSiteSettings(): Promise<SiteSettings> {
  const row = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  if (!row) return DEFAULTS;
  const parsed = SiteSettingsSchema.partial().safeParse(row.value);
  if (!parsed.success) return DEFAULTS;
  return { ...DEFAULTS, ...parsed.data };
}

export async function saveSiteSettings(input: SiteSettings): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key: SETTINGS_KEY },
    create: { key: SETTINGS_KEY, value: input },
    update: { value: input },
  });
}

export const SITE_SETTINGS_DEFAULTS = DEFAULTS;
