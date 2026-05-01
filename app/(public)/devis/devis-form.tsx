'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/use-cart';
import { CloseIcon, WhatsappIcon } from '@/components/icons';
import { formatXof } from '@/lib/format';

interface ApiResponse {
  ok: boolean;
  data?: { quoteId: string; publicRef: string; whatsappUrl: string };
  error?: { code: string; message?: string };
}

type FieldErrors = Partial<Record<'name' | 'phone' | 'location' | 'message', boolean>>;

export function DevisForm() {
  const { items, setQuantity, remove, loaded, clear } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+221');
  const [location, setLocation] = useState('');
  const [delay, setDelay] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const total = items.reduce(
    (sum, i) => sum + (i.priceXof ?? 0) * i.quantity,
    0,
  );
  const hasPricedItems = items.some((i) => typeof i.priceXof === 'number');

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (name.trim().length < 2) e.name = true;
    if (!/^\+221[0-9]{9}$/.test(phone)) e.phone = true;
    if (location.trim().length < 2) e.location = true;
    if (items.length === 0 && message.trim().length < 2) e.message = true;
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError(null);
    const eMap = validate();
    setErrors(eMap);
    if (Object.keys(eMap).length > 0) return;

    setSubmitting(true);
    try {
      const fullMessage = [
        delay ? `Délai souhaité : ${delay}` : null,
        message.trim() || null,
      ]
        .filter(Boolean)
        .join('\n') || null;

      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          phone,
          location,
          message: fullMessage,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data: ApiResponse = await res.json();
      if (!data.ok || !data.data) {
        setServerError(
          data.error?.message ?? 'Une erreur est survenue. Vérifiez vos informations.',
        );
        return;
      }
      clear();
      window.location.href = data.data.whatsappUrl;
    } catch {
      setServerError('Erreur réseau. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!loaded) return <div className="h-40 animate-pulse rounded-lg bg-paper-2" />;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {items.length > 0 && (
        <section className="bg-white rounded-lg border border-paper-2 overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3.5 border-b border-paper-2">
            <span className="ck-eyebrow">{'// Sélection'}</span>
            <span className="font-mono text-[11px] text-steel">
              {items.length} ARTICLE{items.length > 1 ? 'S' : ''}
            </span>
          </div>
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-wrap items-center gap-3 px-5 py-4 border-t border-paper-2 first:border-0"
            >
              <div className="ck-ph w-[70px] h-[70px] shrink-0 text-[9px]">
                {item.sku ?? '—'}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/produits/${item.slug}`}
                  className="font-semibold text-[15px] hover:text-ocre transition-colors"
                >
                  {item.name}
                </Link>
                <div className="font-mono text-[11px] text-steel mt-1">
                  {item.sku ? `${item.sku} · ` : ''}
                  {typeof item.priceXof === 'number'
                    ? `${formatXof(item.priceXof)}${item.unit ?? ''}`
                    : 'Sur devis'}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity(item.productId, item.quantity - 1)}
                  className="w-8 h-8 rounded border border-paper-3 bg-white hover:bg-paper-2 transition-colors"
                  aria-label="Diminuer"
                >
                  −
                </button>
                <span className="font-mono w-7 text-center">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(item.productId, item.quantity + 1)}
                  className="w-8 h-8 rounded border border-paper-3 bg-white hover:bg-paper-2 transition-colors"
                  aria-label="Augmenter"
                >
                  +
                </button>
                {typeof item.priceXof === 'number' && (
                  <span className="font-mono font-semibold min-w-[100px] text-right">
                    {formatXof(item.priceXof * item.quantity)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => remove(item.productId)}
                  className="text-steel hover:text-ocre p-1.5 transition-colors"
                  aria-label="Retirer"
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            </div>
          ))}
          {hasPricedItems && (
            <div className="flex justify-between items-baseline px-5 py-4 border-t-2 border-charcoal">
              <span className="ck-eyebrow">Total indicatif</span>
              <span
                className="font-display font-extrabold text-[28px]"
                style={{ fontStretch: '75%' }}
              >
                {formatXof(total)}
              </span>
            </div>
          )}
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom complet" required error={errors.name}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mamadou Diop"
            className={fieldClass(errors.name)}
            maxLength={120}
          />
        </Field>
        <Field label="Téléphone" required error={errors.phone}>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+221 77 000 00 00"
            className={fieldClass(errors.phone)}
          />
        </Field>
        <Field label="Ville / chantier" required error={errors.location}>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Dakar — Almadies"
            className={fieldClass(errors.location)}
            maxLength={200}
          />
        </Field>
        <Field label="Délai souhaité">
          <select
            value={delay}
            onChange={(e) => setDelay(e.target.value)}
            className={fieldClass(false)}
          >
            <option value="">Pas pressé</option>
            <option>Cette semaine</option>
            <option>Ce mois</option>
            <option>Urgent</option>
          </select>
        </Field>
      </section>

      <section>
        <Field
          label={items.length > 0 ? 'Précisions (facultatif)' : 'Description du besoin'}
          required={items.length === 0}
          error={errors.message}
        >
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Ex. : 4 portes intérieures + 2 fenêtres, livraison Almadies, pose souhaitée fin du mois."
            className={`${fieldClass(errors.message)} h-auto py-3 resize-y`}
          />
        </Field>
      </section>

      {serverError && (
        <div className="rounded-lg bg-ocre-soft px-4 py-3 text-sm text-ocre-deep" role="alert">
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 h-14 px-7 rounded bg-whatsapp text-white font-bold text-base hover:bg-[#1ebe5d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <WhatsappIcon size={20} />
        {submitting ? 'Envoi…' : 'Envoyer via WhatsApp'}
      </button>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="ck-label flex items-center gap-2 mb-1.5 font-mono text-[11px] uppercase tracking-wider text-steel">
        {label}
        {required && <span className="text-ocre">*</span>}
        {error && (
          <span className="text-ocre normal-case tracking-normal text-xs">requis</span>
        )}
      </span>
      {children}
    </label>
  );
}

function fieldClass(error?: boolean) {
  return [
    'block w-full h-12 px-3.5 rounded border-[1.5px] bg-white text-[15px] outline-none transition-colors',
    error ? 'border-ocre' : 'border-paper-3 focus:border-charcoal',
  ].join(' ');
}
