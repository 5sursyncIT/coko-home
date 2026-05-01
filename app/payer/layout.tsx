import Link from 'next/link';
import { Logo } from '@/components/logo';

export default function PayerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-paper-2 bg-white">
        <div className="mx-auto max-w-[760px] px-4 sm:px-8 py-4">
          <Link href="/" aria-label="Accueil Coko-Home">
            <Logo size="md" priority />
          </Link>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-paper-2 py-6">
        <div className="mx-auto max-w-[760px] px-4 sm:px-8 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-widest text-steel">
          <span>Paiement sécurisé · PayTech</span>
          <span>COKO·HOME</span>
        </div>
      </footer>
    </div>
  );
}
