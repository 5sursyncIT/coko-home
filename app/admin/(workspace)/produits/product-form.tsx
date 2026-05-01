'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { z } from 'zod';
import { ImageUploader } from '@/components/admin/image-uploader';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { Field, Input, Textarea, Select, Button, Switch } from '@/components/admin/form';
import { CloseIcon, PlusIcon } from '@/components/icons';

const FormSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Slug : minuscules, chiffres, tirets uniquement')
    .min(3)
    .max(120),
  sku: z.string().max(40),
  name: z.string().min(2).max(200),
  description: z.string().min(2).max(10000),
  priceXof: z.number().int().min(0).nullable(),
  stock: z.number().int().min(0),
  stockThreshold: z.number().int().min(0),
  categoryId: z.string().uuid(),
  originCountry: z.string().max(60),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .min(1)
          .refine((v) => /^https?:\/\//.test(v) || v.startsWith('/'), 'URL invalide'),
        alt: z.string().max(200),
        sort: z.number().int().optional(),
      }),
    )
    .max(8),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  metadata: z.object({
    dim: z.string().max(60),
    unit: z.string().max(20),
    specs: z
      .array(
        z.object({
          key: z.string().min(1).max(40),
          value: z.string().min(1).max(120),
        }),
      )
      .max(20),
  }),
});

type FormValues = z.infer<typeof FormSchema>;

export interface ProductFormData {
  id?: string;
  slug: string;
  sku?: string | null;
  name: string;
  description: string;
  priceXof: number | null;
  stock: number;
  stockThreshold: number;
  categoryId: string;
  originCountry?: string | null;
  images: { url: string; alt?: string; sort?: number }[];
  isPublished: boolean;
  isFeatured: boolean;
  metadata: { dim?: string | null; unit?: string | null; specs?: [string, string][] };
}

interface Category {
  id: string;
  name: string;
}

interface Props {
  categories: Category[];
  initial?: ProductFormData;
}

export function ProductForm({ categories, initial }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      slug: initial?.slug ?? '',
      sku: initial?.sku ?? '',
      name: initial?.name ?? '',
      description: initial?.description ?? '',
      priceXof: initial?.priceXof ?? null,
      stock: initial?.stock ?? 0,
      stockThreshold: initial?.stockThreshold ?? 5,
      categoryId: initial?.categoryId ?? categories[0]?.id ?? '',
      originCountry: initial?.originCountry ?? '',
      images:
        initial?.images.map((i) => ({ url: i.url, alt: i.alt ?? '', sort: i.sort })) ?? [],
      isPublished: initial?.isPublished ?? false,
      isFeatured: initial?.isFeatured ?? false,
      metadata: {
        dim: initial?.metadata?.dim ?? '',
        unit: initial?.metadata?.unit ?? '',
        specs:
          initial?.metadata?.specs?.map(([key, value]) => ({ key, value })) ?? [],
      },
    },
  });

  const imagesField = useFieldArray({ control, name: 'images' });
  const specsField = useFieldArray({ control, name: 'metadata.specs' });

  const watchedImages = watch('images');
  const isPublished = watch('isPublished');

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    const payload = {
      slug: values.slug,
      sku: values.sku || null,
      name: values.name,
      description: values.description,
      priceXof: values.priceXof,
      stock: values.stock,
      stockThreshold: values.stockThreshold,
      categoryId: values.categoryId,
      originCountry: values.originCountry || null,
      images: values.images.map((i, idx) => ({ url: i.url, alt: i.alt || undefined, sort: idx })),
      isPublished: values.isPublished,
      isFeatured: values.isFeatured,
      metadata: {
        dim: values.metadata.dim || null,
        unit: values.metadata.unit || null,
        specs: values.metadata.specs.map((s) => [s.key, s.value]),
      },
    };

    const url = initial?.id ? `/api/admin/products/${initial.id}` : '/api/admin/products';
    const method = initial?.id ? 'PATCH' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) {
        const msg = data.error?.message ?? 'Erreur de validation';
        setError(msg);
        toast.error(msg);
        return;
      }
      toast.success(initial?.id ? 'Produit modifié' : 'Produit créé');
      router.push('/admin/produits');
      router.refresh();
    } catch {
      setError('Erreur réseau');
      toast.error('Erreur réseau');
    }
  });

  const handleDelete = async () => {
    if (!initial?.id) return;
    const res = await fetch(`/api/admin/products/${initial.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Suppression impossible');
      return;
    }
    toast.success(data.data?.unpublished ? 'Produit dépublié' : 'Produit supprimé');
    router.push('/admin/produits');
    router.refresh();
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= imagesField.fields.length) return;
    imagesField.move(from, to);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-7">
      {/* ─── Bloc 1 : Identité ─── */}
      <Section title="Identité">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nom" required error={errors.name?.message}>
            <Input {...register('name')} placeholder="Porte blindée Châtaignier" error={!!errors.name} />
          </Field>
          <Field label="SKU / Référence" error={errors.sku?.message} hint="ex. PT-2040-CHN">
            <Input {...register('sku')} placeholder="—" error={!!errors.sku} className="font-mono" />
          </Field>
        </div>
        <Field label="Slug" required error={errors.slug?.message} hint="URL publique : /produits/{slug}">
          <Input
            {...register('slug')}
            placeholder="porte-blindee-chataignier-210x90"
            error={!!errors.slug}
            className="font-mono"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Catégorie" required error={errors.categoryId?.message}>
            <Select {...register('categoryId')} error={!!errors.categoryId}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Origine" error={errors.originCountry?.message} hint="Turquie, Italie, Chine…">
            <Input {...register('originCountry')} placeholder="—" error={!!errors.originCountry} />
          </Field>
        </div>
        <Field label="Description" required error={errors.description?.message} hint="passe à la ligne pour des paragraphes">
          <Textarea {...register('description')} rows={5} error={!!errors.description} />
        </Field>
      </Section>

      {/* ─── Bloc 2 : Prix & stock ─── */}
      <Section title="Prix & stock">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Prix (FCFA)" hint="vide = sur devis" error={errors.priceXof?.message}>
            <Input
              type="number"
              min={0}
              {...register('priceXof', {
                setValueAs: (v) => (v === '' || v === null ? null : Number(v)),
              })}
              placeholder="—"
              error={!!errors.priceXof}
            />
          </Field>
          <Field label="Stock" required error={errors.stock?.message}>
            <Input type="number" min={0} {...register('stock', { valueAsNumber: true })} error={!!errors.stock} />
          </Field>
          <Field label="Seuil 'stock faible'" required error={errors.stockThreshold?.message}>
            <Input
              type="number"
              min={0}
              {...register('stockThreshold', { valueAsNumber: true })}
              error={!!errors.stockThreshold}
            />
          </Field>
        </div>
      </Section>

      {/* ─── Bloc 3 : Caractéristiques ─── */}
      <Section title="Caractéristiques">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Dimension affichée" hint="ex. 210 × 90 cm" error={errors.metadata?.dim?.message}>
            <Input {...register('metadata.dim')} placeholder="—" error={!!errors.metadata?.dim} />
          </Field>
          <Field label="Unité de prix" hint="ex. /m², /pièce" error={errors.metadata?.unit?.message}>
            <Input {...register('metadata.unit')} placeholder="—" error={!!errors.metadata?.unit} />
          </Field>
        </div>

        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-steel mb-2">
            Tableau de specs
          </div>
          <div className="space-y-2">
            {specsField.fields.map((field, idx) => (
              <div key={field.id} className="flex gap-2">
                <Input
                  {...register(`metadata.specs.${idx}.key`)}
                  placeholder="Dimensions"
                  error={!!errors.metadata?.specs?.[idx]?.key}
                  className="flex-1"
                />
                <Input
                  {...register(`metadata.specs.${idx}.value`)}
                  placeholder="210 × 90 cm"
                  error={!!errors.metadata?.specs?.[idx]?.value}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => specsField.remove(idx)}
                  aria-label="Retirer cette ligne"
                >
                  <CloseIcon size={14} />
                </Button>
              </div>
            ))}
            {specsField.fields.length < 20 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => specsField.append({ key: '', value: '' })}
              >
                <PlusIcon size={14} />
                Ajouter une ligne
              </Button>
            )}
          </div>
        </div>
      </Section>

      {/* ─── Bloc 4 : Images ─── */}
      <Section title="Images" hint="8 maximum — la 1ʳᵉ sert de couverture (catalogue + OG)">
        {watchedImages.length < 8 && (
          <ImageUploader
            onUploaded={(img) => imagesField.append({ url: img.url, alt: '' })}
          />
        )}
        {watchedImages.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {watchedImages.map((img, idx) => (
              <div
                key={idx}
                className="group relative aspect-square overflow-hidden rounded-lg border border-paper-2 bg-paper-2"
              >
                {img.url && (
                  <Image
                    src={img.url}
                    alt={img.alt || ''}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                )}
                {idx === 0 && (
                  <span className="absolute left-2 top-2 rounded bg-ocre-deep px-1.5 py-0.5 text-[10px] font-bold text-white">
                    COUVERTURE
                  </span>
                )}
                <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => moveImage(idx, idx - 1)}
                    disabled={idx === 0}
                    className="rounded bg-charcoal/80 px-2 py-1 text-[11px] text-white hover:bg-charcoal disabled:opacity-30"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(idx, idx + 1)}
                    disabled={idx === watchedImages.length - 1}
                    className="rounded bg-charcoal/80 px-2 py-1 text-[11px] text-white hover:bg-charcoal disabled:opacity-30"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => imagesField.remove(idx)}
                    className="rounded bg-red-600/90 px-2 py-1 text-[11px] text-white hover:bg-red-700"
                  >
                    Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {watchedImages.length > 0 && (
          <div className="space-y-2 mt-3">
            <div className="font-mono text-[11px] uppercase tracking-wider text-steel">Texte alternatif (a11y + SEO)</div>
            {watchedImages.map((_, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-steel w-6">#{idx + 1}</span>
                <Input
                  {...register(`images.${idx}.alt`)}
                  placeholder="Description de l'image…"
                  className="flex-1"
                />
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* ─── Bloc 5 : Publication ─── */}
      <Section title="Publication">
        <div className="grid gap-3 sm:grid-cols-2">
          <Controller
            control={control}
            name="isPublished"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onChange={field.onChange}
                label="Publié"
                hint="visible sur le site public"
              />
            )}
          />
          <Controller
            control={control}
            name="isFeatured"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onChange={field.onChange}
                label="Vedette"
                hint="apparaît sur la page d'accueil"
              />
            )}
          />
        </div>
      </Section>

      {error && (
        <div className="rounded-lg bg-ocre-soft px-4 py-3 text-[14px] text-ocre-deep" role="alert">
          {error}
        </div>
      )}

      <div className="sticky bottom-0 -mx-6 border-t border-paper-2 bg-white/95 px-6 py-3 backdrop-blur flex flex-wrap gap-2 z-10">
        <Button type="submit" disabled={isSubmitting} variant="primary">
          {isSubmitting ? 'Enregistrement…' : initial?.id ? 'Enregistrer' : 'Créer'}
        </Button>
        {isDirty && (
          <span className="self-center text-[12px] text-steel font-mono">
            {'// modifications non sauvegardées'}
          </span>
        )}
        {initial?.id && (
          <ConfirmDialog
            trigger={
              <Button type="button" variant="danger" className="ml-auto">
                {isPublished ? 'Dépublier' : 'Supprimer'}
              </Button>
            }
            title={isPublished ? 'Dépublier ce produit ?' : 'Supprimer ce produit ?'}
            description={
              isPublished
                ? "Le produit sera retiré du site public mais conservé en base. Tu peux le republier plus tard."
                : 'Cette action est irréversible.'
            }
            confirmLabel={isPublished ? 'Dépublier' : 'Supprimer'}
            variant="danger"
            onConfirm={handleDelete}
          />
        )}
      </div>
    </form>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-paper-2 bg-white p-5 space-y-4">
      <div className="flex items-baseline justify-between gap-3 border-b border-paper-2 pb-3">
        <h2
          className="font-display font-extrabold uppercase text-[18px]"
          style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
        >
          {title}
        </h2>
        {hint && <span className="font-mono text-[11px] text-steel">{hint}</span>}
      </div>
      {children}
    </section>
  );
}
