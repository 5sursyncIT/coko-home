'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/admin/form';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

interface Transition {
  next: 'sent' | 'responded' | 'won' | 'lost';
  label: string;
  variant: 'primary' | 'success' | 'ghost' | 'danger';
  confirm?: { title: string; description: string; confirmLabel: string };
}

const TRANSITIONS: Record<string, Transition[]> = {
  sent: [
    {
      next: 'responded',
      label: 'Marquer comme répondu',
      variant: 'primary',
    },
  ],
  responded: [
    {
      next: 'won',
      label: 'Vente conclue (gagné)',
      variant: 'success',
      confirm: {
        title: 'Confirmer la vente ?',
        description:
          'Le stock sera décrémenté pour chaque article du devis (transaction atomique). Si un produit n\'a pas le stock suffisant, l\'opération sera annulée.',
        confirmLabel: 'Confirmer la vente',
      },
    },
    {
      next: 'lost',
      label: 'Vente perdue',
      variant: 'ghost',
    },
  ],
  won: [],
  lost: [],
};

export function DevisActions({
  quoteId,
  currentStatus,
}: {
  quoteId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const transitions = TRANSITIONS[currentStatus] ?? [];

  const apply = async (t: Transition) => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/quotes/${quoteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: t.next }),
      });
      const data = await res.json();
      if (!data.ok) {
        toast.error(data.error?.message ?? 'Action impossible');
        return;
      }
      toast.success(`Devis marqué « ${t.label.toLowerCase()} »`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  if (transitions.length === 0) {
    return (
      <p className="font-mono text-[11px] uppercase tracking-wider text-steel">
        Devis clôturé — aucune action.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {transitions.map((t) =>
        t.confirm ? (
          <ConfirmDialog
            key={t.next}
            trigger={
              <Button variant={t.variant} disabled={submitting}>
                {t.label}
              </Button>
            }
            title={t.confirm.title}
            description={t.confirm.description}
            confirmLabel={t.confirm.confirmLabel}
            variant="primary"
            onConfirm={() => apply(t)}
          />
        ) : (
          <Button
            key={t.next}
            type="button"
            variant={t.variant}
            disabled={submitting}
            onClick={() => apply(t)}
          >
            {t.label}
          </Button>
        ),
      )}
    </div>
  );
}
