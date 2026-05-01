'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Field, Input, Textarea, Button } from '@/components/admin/form';
import { CloseIcon } from '@/components/icons';

const FormSchema = z.object({
  name: z.string().max(120),
  location: z.string().max(200),
  notes: z.string().max(2000),
});
type FormValues = z.infer<typeof FormSchema>;

interface Props {
  customerId: string;
  initial: {
    name: string;
    location: string;
    notes: string;
    tags: string[];
  };
}

export function CustomerEditor({ customerId, initial }: Props) {
  const router = useRouter();
  const [tags, setTags] = useState<string[]>(initial.tags);
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: initial.name,
      location: initial.location,
      notes: initial.notes,
    },
  });

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (!t || tags.includes(t) || tags.length >= 20) return;
    setTags([...tags, t]);
    setTagInput('');
  };

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t));

  const onSubmit = handleSubmit(async (values) => {
    const res = await fetch(`/api/admin/customers/${customerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: values.name || null,
        location: values.location || null,
        notes: values.notes || null,
        tags,
      }),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Erreur');
      return;
    }
    toast.success('Fiche client enregistrée');
    router.refresh();
  });

  return (
    <section className="rounded-lg border border-paper-2 bg-white p-5">
      <h2
        className="font-display font-extrabold uppercase text-[16px] mb-3 pb-3 border-b border-paper-2"
        style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
      >
        Fiche client
      </h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Nom" error={errors.name?.message}>
          <Input {...register('name')} placeholder="—" error={!!errors.name} />
        </Field>
        <Field label="Ville / chantier" error={errors.location?.message}>
          <Input {...register('location')} placeholder="—" error={!!errors.location} />
        </Field>
        <Field label="Notes internes" hint="visibles uniquement par l'équipe" error={errors.notes?.message}>
          <Textarea
            {...register('notes')}
            rows={3}
            placeholder="Informations utiles : préférences, historique d'achats, deadlines…"
            error={!!errors.notes}
          />
        </Field>
        <Field label="Tags" hint={`${tags.length}/20`}>
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="ex. artisan, vip, livraison-rapide"
              />
              <Button type="button" variant="ghost" size="sm" onClick={addTag}>
                Ajouter
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded bg-charcoal px-2 py-0.5 text-[11px] font-medium text-paper"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="hover:text-ocre"
                      aria-label={`Retirer ${t}`}
                    >
                      <CloseIcon size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </Field>

        <div className="flex items-center gap-3 pt-2 border-t border-paper-2">
          <Button type="submit" disabled={isSubmitting} variant="primary" size="sm">
            {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
          </Button>
          {isDirty && (
            <span className="font-mono text-[11px] text-steel">
              {'// modifications non sauvegardées'}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
