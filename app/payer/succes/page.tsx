import Link from 'next/link';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { CheckIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Paiement confirmé — Coko-Home',
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}

export default async function PayerSuccesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';

  let publicRef: string | null = null;
  if (token) {
    const quote = await prisma.quote.findUnique({
      where: { paymentLinkToken: token },
      select: { publicRef: true },
    });
    publicRef = quote?.publicRef ?? null;
  }

  return (
    <div className="mx-auto max-w-[560px] px-4 sm:px-8 py-16 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-5">
        <CheckIcon size={32} />
      </div>
      <div className="ck-eyebrow text-ocre-deep">{'// Paiement confirmé'}</div>
      <h1
        className="ck-display mt-2 text-charcoal"
        style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}
      >
        Merci.
      </h1>
      {publicRef && (
        <p className="mt-3 text-steel text-[15px]">
          Ton paiement pour le devis{' '}
          <strong className="text-charcoal font-mono">{publicRef}</strong> a été reçu.
        </p>
      )}
      <p className="mt-2 text-steel text-[14px]">
        Tu vas recevoir une confirmation sur ton numéro WhatsApp. La livraison sera coordonnée
        directement par notre équipe.
      </p>

      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-2">
        <Link
          href="/"
          className="inline-flex items-center justify-center h-12 px-5 rounded-lg bg-charcoal text-white font-semibold text-sm hover:bg-graphite transition-colors"
        >
          Retour à l&apos;accueil
        </Link>
        <Link
          href="/catalogue"
          className="inline-flex items-center justify-center h-12 px-5 rounded-lg border-[1.5px] border-charcoal text-charcoal font-semibold text-sm hover:bg-charcoal hover:text-paper transition-colors"
        >
          Voir le catalogue
        </Link>
      </div>
    </div>
  );
}
