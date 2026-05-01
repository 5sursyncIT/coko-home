import Link from 'next/link';
import { Logo } from './logo';
import { HeaderNav } from './header-nav';
import { WhatsappButton } from './whatsapp-button';
import { BoltIcon, PhoneIcon, PinIcon, SearchIcon, WhatsappIcon } from './icons';

export function Header() {
  return (
    <>
      {/* ─── Top utility bar ─── */}
      <div className="bg-ocre-deep text-white font-mono text-[11px] tracking-wider py-2">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2 text-white/75">
              <PinIcon size={13} />
              <strong className="text-white font-medium">Sacré-Cœur 3</strong>, Dakar
            </span>
            <span className="hidden md:flex items-center gap-2 text-white/75">
              <PhoneIcon size={13} />
              <strong className="text-white font-medium">+221 33 824 00 00</strong>
            </span>
            <span className="hidden md:flex items-center gap-2 text-white/75">
              <BoltIcon size={13} />
              Réponse {'<'} 1h
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-white/75">
            <span>FR · FCFA</span>
            <span className="text-white/95">{'// IMPORTATION DIRECTE'}</span>
          </div>
        </div>
      </div>

      {/* ─── Main header ─── */}
      <header className="sticky top-0 z-30 bg-white border-b border-paper-2 shadow-[0_1px_0_0_rgba(14,14,14,0.02)]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 py-3 flex items-center gap-4 md:gap-6 lg:gap-8">
          <Link
            href="/"
            aria-label="Accueil Coko-Home"
            className="shrink-0 inline-flex items-center"
          >
            <Logo size="lg" priority />
          </Link>

          <HeaderNav />

          <Link
            href="/catalogue"
            className="hidden lg:flex flex-1 max-w-[340px] relative items-center group"
            aria-label="Rechercher dans le catalogue"
          >
            <SearchIcon size={16} className="absolute left-3 text-steel group-hover:text-ocre-deep transition-colors" />
            <span className="w-full h-10 pl-10 pr-3.5 border-[1.5px] border-paper-2 rounded bg-paper text-[13px] text-steel flex items-center group-hover:border-ocre-deep/40 group-hover:bg-white transition-colors">
              Rechercher : porte, carrelage, mitigeur…
            </span>
          </Link>

          <WhatsappButton
            context="header"
            className="inline-flex items-center gap-2 h-10 px-4 rounded bg-whatsapp text-white font-bold text-[13px] shadow-[0_4px_12px_-4px_rgba(37,211,102,0.5)] hover:bg-[#1ebe5d] hover:shadow-[0_6px_16px_-4px_rgba(37,211,102,0.6)] transition-all"
            ariaLabel="Discuter sur WhatsApp"
          >
            <WhatsappIcon size={16} />
            <span className="hidden sm:inline">WhatsApp</span>
          </WhatsappButton>
        </div>
      </header>
    </>
  );
}
