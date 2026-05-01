const PHONE = process.env.NEXT_PUBLIC_WHATSAPP_BUSINESS_NUMBER ?? '';

export const GENERIC_MESSAGE = "Bonjour, j'ai une question concernant vos produits.";

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}

export function genericUrl(): string {
  return buildWhatsAppUrl(GENERIC_MESSAGE);
}

interface ProductForMessage {
  name: string;
  slug: string;
  priceXof: number | null;
}

export function productMessage(p: ProductForMessage, baseUrl: string): string {
  const price = p.priceXof !== null
    ? `${p.priceXof.toLocaleString('fr-FR')} FCFA`
    : 'Sur devis';
  return [
    'Bonjour, je suis intéressé(e) par :',
    '',
    `📦 ${p.name}`,
    `🔗 ${baseUrl}/produits/${p.slug}`,
    `🏷️ ${price}`,
    '',
    'Pouvez-vous me confirmer la disponibilité ?',
  ].join('\n');
}

interface QuoteForMessage {
  publicRef: string;
  location: string;
  message: string | null;
  items: { name: string; quantity: number }[];
}

export function quoteMessage(q: QuoteForMessage): string {
  const lines = ['Bonjour Coko-Home,', '', 'Demande de devis :'];
  if (q.items.length > 0) {
    lines.push('', 'Produits :', ...q.items.map((i) => `• ${i.name} — × ${i.quantity}`));
  }
  lines.push('', `📍 Lieu du chantier : ${q.location}`);
  if (q.message) lines.push(`💬 ${q.message}`);
  lines.push('', `Référence : ${q.publicRef}`, '', 'Merci.');
  return lines.join('\n');
}

const SENEGAL_PHONE = /^\+221[0-9]{9}$/;

export function isValidSenegalPhone(phone: string): boolean {
  return SENEGAL_PHONE.test(phone);
}

export function formatSenegalPhone(e164: string): string {
  if (!isValidSenegalPhone(e164)) return e164;
  const digits = e164.slice(4);
  return `+221 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
}
