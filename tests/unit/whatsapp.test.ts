import { describe, it, expect } from 'vitest';
import {
  buildWhatsAppUrl,
  productMessage,
  quoteMessage,
  isValidSenegalPhone,
  formatSenegalPhone,
  GENERIC_MESSAGE,
} from '@/lib/whatsapp';

describe('buildWhatsAppUrl', () => {
  it('produces a wa.me URL with the encoded message', () => {
    const url = buildWhatsAppUrl('Hello world');
    expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(url).toContain(encodeURIComponent('Hello world'));
  });

  it('encodes special characters', () => {
    const url = buildWhatsAppUrl('Bonjour à toi');
    expect(url).toContain('Bonjour%20%C3%A0%20toi');
  });
});

describe('productMessage', () => {
  it('formats a product with price in FCFA', () => {
    const msg = productMessage(
      { name: 'Porte test', slug: 'porte-test', priceXof: 285000 },
      'https://coko-home.sn',
    );
    expect(msg).toContain('Porte test');
    expect(msg).toContain('https://coko-home.sn/produits/porte-test');
    expect(msg).toContain('FCFA');
    expect(msg).toContain('Pouvez-vous me confirmer la disponibilité ?');
  });

  it('shows "Sur devis" when price is null', () => {
    const msg = productMessage(
      { name: 'Test', slug: 'test', priceXof: null },
      'https://coko-home.sn',
    );
    expect(msg).toContain('Sur devis');
    expect(msg).not.toContain('FCFA');
  });
});

describe('quoteMessage', () => {
  it('lists multiple items with quantities', () => {
    const msg = quoteMessage({
      publicRef: 'ABC23456',
      location: 'Dakar Yoff',
      message: null,
      items: [
        { name: 'Porte', quantity: 2 },
        { name: 'Fenêtre', quantity: 1 },
      ],
    });
    expect(msg).toContain('• Porte — × 2');
    expect(msg).toContain('• Fenêtre — × 1');
    expect(msg).toContain('Lieu du chantier : Dakar Yoff');
    expect(msg).toContain('Référence : ABC23456');
    expect(msg.endsWith('Merci.')).toBe(true);
  });

  it('omits the products section when items is empty', () => {
    const msg = quoteMessage({
      publicRef: 'Y',
      location: 'L',
      message: 'Besoin libre',
      items: [],
    });
    expect(msg).not.toContain('Produits :');
    expect(msg).toContain('💬 Besoin libre');
  });

  it('includes the optional client message', () => {
    const msg = quoteMessage({
      publicRef: 'X',
      location: 'L',
      message: 'Livraison sous 7 jours',
      items: [{ name: 'P', quantity: 1 }],
    });
    expect(msg).toContain('💬 Livraison sous 7 jours');
  });

  it('omits the message line when null', () => {
    const msg = quoteMessage({
      publicRef: 'X',
      location: 'L',
      message: null,
      items: [{ name: 'P', quantity: 1 }],
    });
    expect(msg).not.toContain('💬');
  });
});

describe('isValidSenegalPhone', () => {
  it.each([
    ['+221770000000', true],
    ['+221700000000', true],
    ['+221760000000', true],
    ['+22177000000', false], // 8 digits after +221
    ['+2217700000000', false], // 10 digits after +221
    ['221770000000', false], // missing +
    ['+33170000000', false], // wrong country code
    ['', false],
  ])('isValidSenegalPhone(%s) === %s', (phone, expected) => {
    expect(isValidSenegalPhone(phone)).toBe(expected);
  });
});

describe('formatSenegalPhone', () => {
  it('formats valid e164 with spacing', () => {
    expect(formatSenegalPhone('+221770123456')).toBe('+221 77 012 34 56');
  });

  it('returns input unchanged if invalid', () => {
    expect(formatSenegalPhone('not-a-phone')).toBe('not-a-phone');
  });
});

describe('GENERIC_MESSAGE', () => {
  it('is the default greeting', () => {
    expect(GENERIC_MESSAGE).toContain('Bonjour');
  });
});
