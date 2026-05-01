import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import { getPaytechConfig } from '@/lib/payment/config';
import { formatXof } from '@/lib/format';
import { PayButton } from './pay-button';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Paiement — Coko-Home',
  robots: { index: false, follow: false },
};

interface PageProps {
  params: Promise<{ token: string }>;
}

interface QuoteItem {
  productId: string;
  name: string;
  quantity: number;
  priceXofSnapshot: number | null;
}

export default async function PayerTokenPage({ params }: PageProps) {
  const { token } = await params;

  const quote = await prisma.quote.findUnique({
    where: { paymentLinkToken: token },
  });
  if (!quote || !quote.paymentLinkAmountXof) notFound();

  const expired = !quote.paymentLinkExpiresAt || quote.paymentLinkExpiresAt < new Date();
  if (expired) {
    return <ExpiredView />;
  }
  if (quote.paymentStatus === 'paid') {
    return <AlreadyPaidView publicRef={quote.publicRef} />;
  }

  const config = await getPaytechConfig();
  if (!config) {
    return <NotConfiguredView />;
  }

  const items = (Array.isArray(quote.items) ? quote.items : []) as unknown as QuoteItem[];
  const sandbox = config.mode === 'test';

  return (
    <div className="mx-auto max-w-[760px] px-4 sm:px-8 py-12">
      <div className="ck-eyebrow text-ocre-deep">{`// Devis ${quote.publicRef}`}</div>
      <h1
        className="ck-display mt-1.5 text-charcoal"
        style={{ fontSize: 'clamp(32px, 5vw, 48px)' }}
      >
        Régler votre devis.
      </h1>
      <p className="mt-2 text-[15px] text-steel">
        Lieu de chantier : <strong className="text-charcoal">{quote.location}</strong>
      </p>

      {sandbox && (
        <div className="mt-5 rounded-lg border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-[13px]">
          <strong>Mode test.</strong> PayTech débitera un montant aléatoire entre 100 et 150 XOF
          pour vérifier la mécanique. Aucun débit réel.
        </div>
      )}

      <section className="mt-8 rounded-lg border border-paper-2 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-paper-2 flex items-baseline justify-between">
          <h2
            className="font-display font-extrabold uppercase text-[16px]"
            style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
          >
            Récapitulatif
          </h2>
          <span className="font-mono text-[11px] text-steel uppercase tracking-wider">
            {items.length} article{items.length > 1 ? 's' : ''}
          </span>
        </div>
        {items.length > 0 && (
          <ul className="divide-y divide-paper-2">
            {items.map((it, i) => (
              <li key={i} className="flex justify-between gap-4 px-5 py-3 text-[14px]">
                <span className="text-charcoal">
                  {it.name}
                  <span className="text-steel font-mono ml-2">× {it.quantity}</span>
                </span>
                {it.priceXofSnapshot !== null && (
                  <span className="font-mono">
                    {formatXof(it.priceXofSnapshot * it.quantity)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-between items-baseline px-5 py-4 border-t-2 border-charcoal bg-paper">
          <span className="ck-eyebrow">Montant à payer</span>
          <span
            className="font-display font-extrabold text-[32px] sm:text-[40px] leading-none"
            style={{ fontStretch: '75%' }}
          >
            {formatXof(quote.paymentLinkAmountXof)}
          </span>
        </div>
      </section>

      <div className="mt-6">
        <PayButton token={token} />
      </div>

      <div className="mt-6 text-[13px] text-steel space-y-2">
        <p>
          <strong>Moyens acceptés</strong> : Wave, Orange Money, Free Money, cartes bancaires (selon
          configuration). Tu choisis ton moyen sur la page suivante.
        </p>
        <p>
          Une question ? Reviens sur{' '}
          <Link href="/" className="text-ocre-deep hover:underline">
            Coko-Home
          </Link>{' '}
          ou contacte-nous via WhatsApp.
        </p>
      </div>
    </div>
  );
}

function ExpiredView() {
  return (
    <div className="mx-auto max-w-[560px] px-4 sm:px-8 py-16 text-center">
      <div className="ck-eyebrow text-ocre-deep">{'// Lien expiré'}</div>
      <h1
        className="ck-display mt-2 text-charcoal"
        style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}
      >
        Ce lien a expiré.
      </h1>
      <p className="mt-3 text-steel text-[15px]">
        Demande à Coko-Home de te générer un nouveau lien de paiement via WhatsApp.
      </p>
      <Link
        href="/contact"
        className="mt-6 inline-flex items-center justify-center h-12 px-6 rounded-lg bg-ocre-deep text-white font-semibold text-sm hover:bg-ocre transition-colors"
      >
        Contacter Coko-Home
      </Link>
    </div>
  );
}

function AlreadyPaidView({ publicRef }: { publicRef: string }) {
  return (
    <div className="mx-auto max-w-[560px] px-4 sm:px-8 py-16 text-center">
      <div className="ck-eyebrow text-ocre-deep">{`// Devis ${publicRef}`}</div>
      <h1
        className="ck-display mt-2 text-charcoal"
        style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}
      >
        Déjà payé.
      </h1>
      <p className="mt-3 text-steel text-[15px]">
        Ce devis a déjà été réglé. Si tu penses qu&apos;il y a une erreur, contacte-nous.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center justify-center h-12 px-6 rounded-lg border-[1.5px] border-charcoal text-charcoal font-semibold text-sm hover:bg-charcoal hover:text-paper transition-colors"
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}

function NotConfiguredView() {
  return (
    <div className="mx-auto max-w-[560px] px-4 sm:px-8 py-16 text-center">
      <div className="ck-eyebrow text-ocre-deep">{'// Indisponible'}</div>
      <h1
        className="ck-display mt-2 text-charcoal"
        style={{ fontSize: 'clamp(28px, 5vw, 40px)' }}
      >
        Paiement temporairement indisponible.
      </h1>
      <p className="mt-3 text-steel text-[15px]">
        Le service de paiement n&apos;est pas configuré. Contacte Coko-Home pour finaliser ta
        commande.
      </p>
    </div>
  );
}
