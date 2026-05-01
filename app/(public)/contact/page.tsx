import type { Metadata } from 'next';
import Link from 'next/link';
import { WhatsappButton } from '@/components/whatsapp-button';
import { PhoneIcon, PinIcon, WhatsappIcon } from '@/components/icons';
import { getSiteSettings } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contactez Coko-Home : showroom, téléphone et WhatsApp.',
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const HOURS = [
    ['Lundi – Vendredi', settings.hoursWeekday],
    ['Samedi', settings.hoursSaturday],
    ['Dimanche', settings.hoursSunday],
  ];
  const waFormatted = settings.contactWhatsapp;
  const landline = settings.contactPhone;

  return (
    <div className="mx-auto max-w-[880px] px-4 sm:px-8 py-12 sm:py-16 pb-24">
      <div className="ck-eyebrow text-ocre">{'// Showroom · Dakar'}</div>
      <h1
        className="ck-display mt-1.5 text-charcoal"
        style={{ fontSize: 'clamp(36px, 5.5vw, 56px)' }}
      >
        On vous écoute.
      </h1>
      <p className="mt-3 text-base text-steel">
        Passez au showroom, appelez-nous, ou écrivez-nous sur WhatsApp.
      </p>

      <div className="ck-ph relative mt-8 h-[280px] rounded-lg">
        [ CARTE · DAKAR · SACRÉ-CŒUR 3 ]
        <span
          className="absolute top-1/2 left-1/2 text-ocre"
          style={{ transform: 'translate(-50%, -100%)' }}
          aria-hidden
        >
          <PinIcon size={44} />
        </span>
      </div>

      <div className="mt-7 grid gap-3.5 sm:grid-cols-3">
        <div className="bg-white rounded-lg border border-paper-2 p-5">
          <span className="text-ocre">
            <PinIcon size={24} />
          </span>
          <div className="ck-eyebrow mt-3.5">Adresse</div>
          <div className="mt-1 text-[15px] font-medium whitespace-pre-line">
            {`${settings.contactAddress}\n${settings.contactCity}`}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-paper-2 p-5">
          <span className="text-ocre">
            <PhoneIcon size={24} />
          </span>
          <div className="ck-eyebrow mt-3.5">Téléphone</div>
          <a
            href={`tel:${landline.replace(/\s/g, '')}`}
            className="mt-1 block text-[15px] font-medium hover:text-ocre transition-colors"
          >
            {landline}
          </a>
        </div>
        <div className="bg-white rounded-lg border border-paper-2 p-5">
          <span className="text-ocre">
            <WhatsappIcon size={24} />
          </span>
          <div className="ck-eyebrow mt-3.5">WhatsApp</div>
          <div className="mt-1 text-[15px] font-medium">{waFormatted}</div>
          <WhatsappButton
            context="header"
            className="inline-flex items-center gap-1.5 mt-3 h-9 px-3 rounded bg-whatsapp text-white text-[13px] font-bold hover:bg-[#1ebe5d] transition-colors"
          >
            <WhatsappIcon size={14} />
            Écrire
          </WhatsappButton>
        </div>
      </div>

      <div className="mt-7">
        <div className="ck-eyebrow mb-2.5">{'// Horaires'}</div>
        <div className="bg-white rounded-lg border border-paper-2 overflow-hidden">
          {HOURS.map(([d, h], i) => (
            <div
              key={d}
              className={`flex justify-between items-center px-5 py-3.5 text-[15px] ${
                i > 0 ? 'border-t border-paper-2' : ''
              }`}
            >
              <span className="text-steel">{d}</span>
              <span className="font-mono font-medium">{h}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 text-sm text-steel">
        Besoin d&apos;un devis détaillé ?{' '}
        <Link href="/devis" className="text-ocre hover:underline">
          Demandez-le ici
        </Link>
        .
      </div>
    </div>
  );
}
