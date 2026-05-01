'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Field, Input, Button } from '@/components/admin/form';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { formatXof } from '@/lib/format';

interface Props {
  quoteId: string;
  status: string;
  totalSnapshotXof: number;
  current: {
    token: string | null;
    url: string | null;
    expiresAt: string | null;
    amountXof: number | null;
    paymentStatus: string | null;
  };
}

const PAYMENT_STATUS_LABEL: Record<string, string> = {
  pending: 'En attente',
  paid: 'Payé',
  failed: 'Échec',
  refunded: 'Remboursé',
  expired: 'Expiré',
};

export function PaymentLink({ quoteId, status, totalSnapshotXof, current }: Props) {
  const router = useRouter();
  const [amount, setAmount] = useState(current.amountXof ?? totalSnapshotXof);
  const [days, setDays] = useState(7);
  const [pending, setPending] = useState(false);

  const isWon = status === 'won';
  const hasLink = Boolean(current.token);
  const expired = current.expiresAt ? new Date(current.expiresAt) < new Date() : false;

  const generate = async () => {
    setPending(true);
    try {
      const res = await fetch(`/api/admin/quotes/${quoteId}/payment-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountXof: amount, expiresInDays: days }),
      });
      const data = await res.json();
      if (!data.ok) {
        toast.error(data.error?.message ?? 'Erreur');
        return;
      }
      toast.success('Lien généré');
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  const revoke = async () => {
    const res = await fetch(`/api/admin/quotes/${quoteId}/payment-link`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.ok) {
      toast.error('Révocation impossible');
      return;
    }
    toast.success('Lien révoqué');
    router.refresh();
  };

  const copy = async () => {
    if (!current.url) return;
    try {
      await navigator.clipboard.writeText(current.url);
      toast.success('Lien copié');
    } catch {
      toast.error('Copie impossible');
    }
  };

  if (!isWon) {
    return (
      <section className="rounded-lg border border-paper-2 bg-paper p-5">
        <h2
          className="font-display font-extrabold uppercase text-[16px] mb-2"
          style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
        >
          Lien de paiement
        </h2>
        <p className="text-[13px] text-steel">
          Disponible une fois le devis marqué <strong>« gagné »</strong>.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-paper-2 bg-white p-5">
      <h2
        className="font-display font-extrabold uppercase text-[16px] mb-3 pb-3 border-b border-paper-2"
        style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
      >
        Lien de paiement
      </h2>

      {hasLink ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Mini label="Montant">{formatXof(current.amountXof ?? 0)}</Mini>
            <Mini label="Statut">
              <span className={expired ? 'text-ocre-deep' : 'text-charcoal'}>
                {expired ? 'Expiré' : PAYMENT_STATUS_LABEL[current.paymentStatus ?? 'pending']}
              </span>
            </Mini>
            <Mini label="Expire">
              {current.expiresAt
                ? new Date(current.expiresAt).toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : '—'}
            </Mini>
          </div>

          {current.url && !expired && current.paymentStatus !== 'paid' && (
            <div className="flex gap-2">
              <input
                readOnly
                value={current.url}
                className="flex-1 h-10 px-3 rounded-lg border-[1.5px] border-paper-3 bg-paper text-[13px] font-mono text-steel"
                onClick={(e) => e.currentTarget.select()}
              />
              <Button type="button" variant="primary" size="sm" onClick={copy}>
                Copier
              </Button>
            </div>
          )}

          {current.paymentStatus !== 'paid' && (
            <p className="text-[12px] text-steel">
              Envoie ce lien au client via WhatsApp manuellement. Il sera redirigé vers la
              checkout PayTech.
            </p>
          )}

          {current.paymentStatus !== 'paid' && (
            <div className="pt-3 border-t border-paper-2">
              <ConfirmDialog
                trigger={
                  <Button type="button" variant="danger" size="sm" disabled={pending}>
                    Révoquer le lien
                  </Button>
                }
                title="Révoquer ce lien de paiement ?"
                description="Le client ne pourra plus payer via ce lien. Les paiements déjà effectués ne sont pas affectés."
                confirmLabel="Révoquer"
                onConfirm={revoke}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Montant à payer (FCFA)" required>
              <Input
                type="number"
                min={100}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
              />
            </Field>
            <Field label="Validité (jours)" hint="le lien expire après ce délai">
              <Input
                type="number"
                min={1}
                max={30}
                value={days}
                onChange={(e) => setDays(Number(e.target.value) || 7)}
              />
            </Field>
          </div>
          <Button
            type="button"
            variant="primary"
            onClick={generate}
            disabled={pending || amount < 100}
          >
            {pending ? 'Génération…' : 'Générer le lien'}
          </Button>
        </div>
      )}
    </section>
  );
}

function Mini({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-paper p-3">
      <p className="font-mono text-[10px] uppercase tracking-wider text-steel">{label}</p>
      <p className="mt-1 font-semibold text-[14px]">{children}</p>
    </div>
  );
}
