'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Field, Input, Select, Button } from '@/components/admin/form';

const FormSchema = z.object({
  paytechApiKey: z.string(),
  paytechApiSecret: z.string(),
  paytechMode: z.enum(['test', 'prod']),
  paytechTargetPayment: z.string().max(200),
});
type FormValues = z.infer<typeof FormSchema>;

interface Props {
  initial: {
    maskedApiKey: string;
    maskedApiSecret: string;
    hasApiKey: boolean;
    hasApiSecret: boolean;
    keySource: 'db' | 'env' | 'none';
    secretSource: 'db' | 'env' | 'none';
    mode: 'test' | 'prod';
    targetPayment: string;
  };
}

function sourceLabel(s: 'db' | 'env' | 'none', has: boolean) {
  if (!has) return 'aucune clé enregistrée';
  if (s === 'db') return 'enregistrée en base';
  if (s === 'env') return 'lue depuis .env (fallback)';
  return 'aucune clé enregistrée';
}

export function PaymentSettingsForm({ initial }: Props) {
  const router = useRouter();
  const [editKey, setEditKey] = useState(false);
  const [editSecret, setEditSecret] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      paytechApiKey: '',
      paytechApiSecret: '',
      paytechMode: initial.mode,
      paytechTargetPayment: initial.targetPayment,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const payload: Record<string, unknown> = {
      paytechMode: values.paytechMode,
      paytechTargetPayment: values.paytechTargetPayment,
    };
    if (editKey && values.paytechApiKey) payload.paytechApiKey = values.paytechApiKey;
    if (editSecret && values.paytechApiSecret) payload.paytechApiSecret = values.paytechApiSecret;

    const res = await fetch('/api/admin/payment-settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Erreur');
      return;
    }
    toast.success('Configuration paiement enregistrée');
    setEditKey(false);
    setEditSecret(false);
    reset({
      paytechApiKey: '',
      paytechApiSecret: '',
      paytechMode: values.paytechMode,
      paytechTargetPayment: values.paytechTargetPayment,
    });
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-paper-2 bg-white p-5">
      <div
        className={`rounded-lg border-l-4 px-4 py-3 text-[13px] ${
          initial.mode === 'prod' ? 'border-emerald-500 bg-emerald-50' : 'border-amber-500 bg-amber-50'
        }`}
      >
        {initial.mode === 'prod' ? (
          <>
            <strong>Mode production actif.</strong> Les paiements sont réels — les clients sont
            débités du montant exact.
          </>
        ) : (
          <>
            <strong>Mode test (sandbox).</strong> PayTech débite un montant aléatoire entre 100 et
            150 XOF, indépendamment du panier. Le mode prod nécessite une validation manuelle de
            ton compte (envoi de NINEA, RC, statuts à <strong>contact@paytech.sn</strong>).
          </>
        )}
      </div>

      <Field
        label="Clé API"
        hint={sourceLabel(initial.keySource, initial.hasApiKey)}
        error={errors.paytechApiKey?.message}
      >
        {editKey ? (
          <div className="flex gap-2">
            <Input
              {...register('paytechApiKey')}
              type="password"
              placeholder="106db5..."
              error={!!errors.paytechApiKey}
              autoComplete="new-password"
              autoFocus
              className="font-mono"
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditKey(false)}>
              Annuler
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="flex-1 h-10 px-3 rounded-lg border-[1.5px] border-paper-3 bg-paper text-[14px] text-steel font-mono flex items-center">
              {initial.maskedApiKey || '—'}
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditKey(true)}>
              Modifier
            </Button>
          </div>
        )}
      </Field>

      <Field
        label="Clé secrète"
        hint={sourceLabel(initial.secretSource, initial.hasApiSecret)}
        error={errors.paytechApiSecret?.message}
      >
        {editSecret ? (
          <div className="flex gap-2">
            <Input
              {...register('paytechApiSecret')}
              type="password"
              placeholder="3c38ad..."
              error={!!errors.paytechApiSecret}
              autoComplete="new-password"
              autoFocus
              className="font-mono"
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditSecret(false)}>
              Annuler
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="flex-1 h-10 px-3 rounded-lg border-[1.5px] border-paper-3 bg-paper text-[14px] text-steel font-mono flex items-center">
              {initial.maskedApiSecret || '—'}
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditSecret(true)}>
              Modifier
            </Button>
          </div>
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mode" required error={errors.paytechMode?.message}>
          <Select {...register('paytechMode')} error={!!errors.paytechMode}>
            <option value="test">Test (sandbox)</option>
            <option value="prod">Production</option>
          </Select>
        </Field>
        <Field
          label="Méthodes (CSV, vide = toutes)"
          hint="ex. Wave, Orange Money, Free Money"
          error={errors.paytechTargetPayment?.message}
        >
          <Input
            {...register('paytechTargetPayment')}
            placeholder="Wave, Orange Money"
            error={!!errors.paytechTargetPayment}
          />
        </Field>
      </div>

      <div className="flex items-center gap-3 pt-2 border-t border-paper-2">
        <Button type="submit" disabled={isSubmitting} variant="primary" size="sm">
          {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
        {(isDirty || editKey || editSecret) && (
          <span className="font-mono text-[11px] text-steel">
            {'// modifications non sauvegardées'}
          </span>
        )}
      </div>
    </form>
  );
}
