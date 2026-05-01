import type { Metadata } from 'next';
import { DevisForm } from './devis-form';

export const metadata: Metadata = {
  title: 'Demande de devis',
  description:
    "Demandez un devis structuré pour vos matériaux de second œuvre. Réponse rapide via WhatsApp.",
};

export default function DevisPage() {
  return (
    <div className="mx-auto max-w-[880px] px-4 sm:px-8 py-12 sm:py-16 pb-24">
      <div className="ck-eyebrow text-ocre">{'// Devis gratuit · Réponse < 1h'}</div>
      <h1
        className="ck-display mt-1.5 text-charcoal"
        style={{ fontSize: 'clamp(36px, 5.5vw, 56px)' }}
      >
        Parlons de votre chantier.
      </h1>
      <p className="mt-3 text-base text-steel">
        Décrivez votre besoin. Nous vous répondons en moins d&apos;une heure ouvrée sur WhatsApp.
      </p>
      <div className="mt-8">
        <DevisForm />
      </div>
    </div>
  );
}
