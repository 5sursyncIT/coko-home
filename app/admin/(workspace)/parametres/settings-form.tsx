'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Field, Input, Textarea, Button } from '@/components/admin/form';
import { SiteSettingsSchema, type SiteSettings } from '@/lib/site-settings';

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SiteSettings>({
    resolver: zodResolver(SiteSettingsSchema),
    defaultValues: initial,
  });

  const onSubmit = handleSubmit(async (values) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Erreur');
      return;
    }
    toast.success('Paramètres enregistrés');
    router.refresh();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Section title="Coordonnées (page contact + footer)">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Téléphone fixe" required error={errors.contactPhone?.message}>
            <Input {...register('contactPhone')} error={!!errors.contactPhone} />
          </Field>
          <Field label="Numéro WhatsApp affiché" required error={errors.contactWhatsapp?.message}>
            <Input {...register('contactWhatsapp')} error={!!errors.contactWhatsapp} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Adresse" required error={errors.contactAddress?.message}>
            <Input {...register('contactAddress')} error={!!errors.contactAddress} />
          </Field>
          <Field label="Ville / pays" required error={errors.contactCity?.message}>
            <Input {...register('contactCity')} error={!!errors.contactCity} />
          </Field>
        </div>
      </Section>

      <Section title="Horaires d'ouverture">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Lundi – Vendredi" required error={errors.hoursWeekday?.message}>
            <Input {...register('hoursWeekday')} error={!!errors.hoursWeekday} />
          </Field>
          <Field label="Samedi" required error={errors.hoursSaturday?.message}>
            <Input {...register('hoursSaturday')} error={!!errors.hoursSaturday} />
          </Field>
          <Field label="Dimanche" required error={errors.hoursSunday?.message}>
            <Input {...register('hoursSunday')} error={!!errors.hoursSunday} />
          </Field>
        </div>
      </Section>

      <Section title="Hero (page d'accueil)">
        <Field label="Eyebrow" hint="texte mono au-dessus du titre" error={errors.heroEyebrow?.message}>
          <Input {...register('heroEyebrow')} error={!!errors.heroEyebrow} className="font-mono" />
        </Field>
        <Field
          label="Titre principal"
          hint="multi-ligne avec ↵ — la dernière ligne est mise en accent ocre"
          required
          error={errors.heroTitle?.message}
        >
          <Textarea {...register('heroTitle')} rows={3} error={!!errors.heroTitle} />
        </Field>
        <Field label="Sous-titre" required error={errors.heroSubtitle?.message}>
          <Textarea {...register('heroSubtitle')} rows={3} error={!!errors.heroSubtitle} />
        </Field>
      </Section>

      <Section title="Header (barre du haut)">
        <Field label="Badge utility bar" hint="texte ocre à droite, ex. // IMPORTATION DIRECTE">
          <Input {...register('utilityBarBadge')} error={!!errors.utilityBarBadge} className="font-mono" />
        </Field>
      </Section>

      <div className="sticky bottom-0 -mx-6 border-t border-paper-2 bg-white/95 px-6 py-3 backdrop-blur flex items-center gap-3 z-10">
        <Button type="submit" disabled={isSubmitting} variant="primary">
          {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
        {isDirty && (
          <span className="font-mono text-[11px] text-steel">
            {'// modifications non sauvegardées'}
          </span>
        )}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-paper-2 bg-white p-5 space-y-4">
      <h2
        className="font-display font-extrabold uppercase text-[16px] pb-3 border-b border-paper-2"
        style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
