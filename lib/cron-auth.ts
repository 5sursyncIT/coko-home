import type { NextRequest } from 'next/server';

/**
 * Auth pour les endpoints `/api/cron/*` — header `Authorization: Bearer ${CRON_SECRET}`.
 * Le secret vit en `.env` (pas en DB) — ces endpoints sont appelés par crontab système,
 * pas par un humain via l'admin.
 */
export function isAuthorizedCron(req: NextRequest): boolean {
  const expected = process.env.CRON_SECRET;
  if (!expected || expected.length < 16) return false;
  const auth = req.headers.get('authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return false;
  const provided = auth.slice('Bearer '.length).trim();
  if (provided.length !== expected.length) return false;
  // Comparaison constante (anti-timing).
  let out = 0;
  for (let i = 0; i < provided.length; i++) {
    out |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return out === 0;
}
