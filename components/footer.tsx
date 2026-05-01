import Link from 'next/link';
import { Logo } from './logo';
import { WhatsappButton } from './whatsapp-button';
import { WhatsappIcon } from './icons';

const CATEGORIES = [
  { slug: 'portes', name: 'Portes' },
  { slug: 'fenetres', name: 'Fenêtres' },
  { slug: 'carrelage', name: 'Carrelage' },
  { slug: 'sanitaires', name: 'Sanitaires' },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-charcoal text-paper/70 pt-16 pb-8 border-t border-paper/10">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 grid gap-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo inverse size="lg" />
          <p className="mt-4 text-[13px] leading-relaxed max-w-xs">
            Plateforme d&apos;importation et de distribution de matériaux de second œuvre.
            Importation directe Turquie · Italie · Espagne · Chine.
          </p>
          <div className="mt-5">
            <WhatsappButton
              context="footer"
              className="inline-flex items-center gap-2 h-9 px-3 rounded bg-whatsapp text-white text-[13px] font-bold hover:bg-[#1ebe5d] transition-colors"
            >
              <WhatsappIcon size={14} />
              WhatsApp
            </WhatsappButton>
          </div>
        </div>
        <div>
          <h4 className="font-mono text-[11px] uppercase tracking-wider text-paper mb-4">Catalogue</h4>
          <ul className="space-y-2 text-[13px]">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/catalogue/${c.slug}`} className="hover:text-ocre transition-colors">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/catalogue" className="hover:text-ocre transition-colors">
                Tout le catalogue
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-mono text-[11px] uppercase tracking-wider text-paper mb-4">Service</h4>
          <ul className="space-y-2 text-[13px]">
            <li>
              <Link href="/devis" className="hover:text-ocre transition-colors">
                Demander un devis
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-ocre transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/a-propos" className="hover:text-ocre transition-colors">
                À propos
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-mono text-[11px] uppercase tracking-wider text-paper mb-4">Contact</h4>
          <ul className="space-y-2 text-[13px]">
            <li>Sacré-Cœur 3</li>
            <li>Dakar, Sénégal</li>
            <li>+221 33 824 00 00</li>
            <li>+221 77 000 00 00</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 mt-10 pt-6 border-t border-paper/10 flex flex-col sm:flex-row justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-paper/40">
        <span>COKO·HOME — DAKAR · {year}</span>
        <span>{'// SECOND ŒUVRE · IMPORTATION DIRECTE'}</span>
      </div>
    </footer>
  );
}
