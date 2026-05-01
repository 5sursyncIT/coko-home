import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowIcon } from '@/components/icons';

export const metadata: Metadata = {
  title: 'À propos',
  description:
    'Coko-Home, importateur direct de matériaux de second œuvre au Sénégal.',
};

const ARGS = [
  ['01', 'Importation directe', "Turquie · Italie · Espagne · Chine. Pas d'intermédiaire, prix d'usine."],
  ['02', 'Qualité contrôlée', 'Sélection rigoureuse de chaque référence avant et après réception.'],
  ['03', 'Service WhatsApp', 'Réponse en moins d\'une heure ouvrée. Photos et conseil technique inclus.'],
  ['04', 'Marché sénégalais', 'Offre pensée pour les artisans, promoteurs et particuliers locaux.'],
] as const;

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[880px] px-4 sm:px-8 py-12 sm:py-16 pb-24">
      <div className="ck-eyebrow text-ocre">{'// À propos · Coko-Home'}</div>
      <h1
        className="ck-display mt-1.5 text-charcoal"
        style={{ fontSize: 'clamp(36px, 5.5vw, 56px)' }}
      >
        Construire mieux,
        <br />
        plus simple.
      </h1>

      <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-graphite">
        <p>
          Coko-Home est un importateur direct de matériaux de second œuvre — portes, fenêtres,
          carrelage et sanitaires — basé à Dakar. Nous sélectionnons nos produits en Turquie,
          Italie, Espagne et Chine, sans intermédiaire.
        </p>
        <p>
          Notre objectif : proposer des matériaux de qualité à des prix adaptés au marché
          sénégalais, avec une logistique maîtrisée et un service client réactif sur WhatsApp.
        </p>
      </div>

      <div className="mt-10 grid gap-px sm:grid-cols-2 bg-paper-3 border border-paper-3 rounded-[10px] overflow-hidden">
        {ARGS.map(([n, t, d]) => (
          <div key={n} className="bg-white px-6 py-7 flex flex-col gap-2">
            <div className="font-mono text-[13px] text-ocre font-semibold">{n}</div>
            <div
              className="font-display font-extrabold uppercase text-[20px]"
              style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
            >
              {t}
            </div>
            <div className="text-sm text-steel leading-relaxed">{d}</div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-2 h-12 px-5 rounded bg-charcoal text-paper font-semibold text-sm hover:bg-black transition-colors"
        >
          Voir le catalogue
          <ArrowIcon size={16} />
        </Link>
        <Link
          href="/devis"
          className="inline-flex items-center gap-2 h-12 px-5 rounded border-[1.5px] border-charcoal text-charcoal font-semibold text-sm hover:bg-charcoal hover:text-paper transition-colors"
        >
          Demander un devis
        </Link>
      </div>
    </div>
  );
}
