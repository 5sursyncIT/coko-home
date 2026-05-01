import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Paiement annulé — Coko-Home',
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}

export default async function PayerEchecPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';

  return (
    <div className="mx-auto max-w-[560px] px-4 sm:px-8 py-16 text-center">
      <div className="ck-eyebrow text-ocre-deep">{'// Paiement annulé'}</div>
      <h1
        className="ck-display mt-2 text-charcoal"
        style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}
      >
        Le paiement n&apos;a pas abouti.
      </h1>
      <p className="mt-3 text-steel text-[15px]">
        Tu peux réessayer en revenant sur ton lien de paiement, ou nous contacter via WhatsApp.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-2">
        {token && (
          <Link
            href={`/payer/${token}`}
            className="inline-flex items-center justify-center h-12 px-5 rounded-lg bg-ocre-deep text-white font-semibold text-sm hover:bg-ocre transition-colors"
          >
            Réessayer
          </Link>
        )}
        <Link
          href="/contact"
          className="inline-flex items-center justify-center h-12 px-5 rounded-lg border-[1.5px] border-charcoal text-charcoal font-semibold text-sm hover:bg-charcoal hover:text-paper transition-colors"
        >
          Contacter Coko-Home
        </Link>
      </div>
    </div>
  );
}
