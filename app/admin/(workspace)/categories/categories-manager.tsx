'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Field, Input, Textarea, Button } from '@/components/admin/form';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { ArrowIcon, CloseIcon, PlusIcon } from '@/components/icons';

interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  productCount: number;
}

const FormSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug : minuscules, chiffres, tirets uniquement').min(2).max(60),
  name: z.string().min(2).max(80),
  description: z.string().max(500),
  sortOrder: z.number().int().min(0).max(9999),
});
type FormValues = z.infer<typeof FormSchema>;

export function CategoriesManager({ initial }: { initial: Category[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [, startTransition] = useTransition();

  const moveTo = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target]!, next[idx]!];
    setItems(next);
    const res = await fetch('/api/admin/categories', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: next.map((c) => c.id) }),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error('Erreur de réordonnancement');
      setItems(items);
      return;
    }
    toast.success('Ordre enregistré');
    startTransition(() => router.refresh());
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Suppression impossible');
      return;
    }
    toast.success('Catégorie supprimée');
    setItems((prev) => prev.filter((c) => c.id !== id));
    startTransition(() => router.refresh());
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-paper-2 bg-white">
        <table className="min-w-full text-sm">
          <thead className="border-b border-paper-2 bg-paper">
            <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
              <th className="px-4 py-3 w-20">Ordre</th>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3 text-right">Produits</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-2">
            {items.map((c, idx) => (
              <tr key={c.id} className={editingId === c.id ? 'bg-paper' : ''}>
                {editingId === c.id ? (
                  <td colSpan={5} className="p-4">
                    <CategoryForm
                      initial={c}
                      onCancel={() => setEditingId(null)}
                      onSaved={(updated) => {
                        setItems((prev) =>
                          prev.map((p) =>
                            p.id === c.id
                              ? {
                                  ...p,
                                  slug: updated.slug,
                                  name: updated.name,
                                  description: updated.description || null,
                                  sortOrder: updated.sortOrder,
                                }
                              : p,
                          ),
                        );
                        setEditingId(null);
                        startTransition(() => router.refresh());
                      }}
                    />
                  </td>
                ) : (
                  <>
                    <td className="px-4 py-3">
                      <div className="inline-flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveTo(idx, -1)}
                          disabled={idx === 0}
                          className="text-steel hover:text-ocre-deep disabled:opacity-30"
                          aria-label="Monter"
                        >
                          <ArrowIcon size={14} className="-rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveTo(idx, 1)}
                          disabled={idx === items.length - 1}
                          className="text-steel hover:text-ocre-deep disabled:opacity-30"
                          aria-label="Descendre"
                        >
                          <ArrowIcon size={14} className="rotate-90" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-charcoal">{c.name}</div>
                      {c.description && (
                        <div className="mt-0.5 text-[12px] text-steel line-clamp-1">
                          {c.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-[12px] text-steel">{c.slug}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px]">
                      {c.productCount}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditingId(c.id)}>
                          Modifier
                        </Button>
                        <ConfirmDialog
                          trigger={
                            <Button variant="danger" size="sm" disabled={c.productCount > 0}>
                              Supprimer
                            </Button>
                          }
                          title={`Supprimer « ${c.name} » ?`}
                          description="Cette action est irréversible."
                          confirmLabel="Supprimer"
                          variant="danger"
                          onConfirm={() => handleDelete(c.id)}
                        />
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="p-8 text-center text-steel">Aucune catégorie pour le moment.</p>
        )}
      </div>

      {adding ? (
        <div className="rounded-lg border border-paper-2 bg-white p-4">
          <CategoryForm
            onCancel={() => setAdding(false)}
            onSaved={(saved) => {
              setItems((prev) => [
                ...prev,
                {
                  id: saved.id!,
                  slug: saved.slug,
                  name: saved.name,
                  description: saved.description || null,
                  sortOrder: saved.sortOrder,
                  productCount: 0,
                },
              ]);
              setAdding(false);
              startTransition(() => router.refresh());
            }}
          />
        </div>
      ) : (
        <Button onClick={() => setAdding(true)} variant="primary">
          <PlusIcon size={16} />
          Nouvelle catégorie
        </Button>
      )}
    </div>
  );
}

function CategoryForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial?: Partial<Category>;
  onSaved: (cat: { id?: string; slug: string; name: string; description: string; sortOrder: number }) => void;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      slug: initial?.slug ?? '',
      name: initial?.name ?? '',
      description: initial?.description ?? '',
      sortOrder: initial?.sortOrder ?? 1,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const url = initial?.id ? `/api/admin/categories/${initial.id}` : '/api/admin/categories';
    const method = initial?.id ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, description: values.description || null }),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Erreur');
      return;
    }
    toast.success(initial?.id ? 'Catégorie modifiée' : 'Catégorie créée');
    onSaved({ id: data.data?.id ?? initial?.id, ...values });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom" required error={errors.name?.message}>
          <Input
            {...register('name')}
            placeholder="Portes"
            error={!!errors.name}
            autoFocus
          />
        </Field>
        <Field label="Slug" required error={errors.slug?.message} hint="minuscules, tirets">
          <Input
            {...register('slug')}
            placeholder="portes"
            error={!!errors.slug}
            className="font-mono"
          />
        </Field>
      </div>
      <Field label="Description" hint="500 caractères max">
        <Textarea
          {...register('description')}
          rows={2}
          placeholder="Portes blindées, intérieures, coulissantes…"
          error={!!errors.description}
        />
      </Field>
      <Field label="Position" required error={errors.sortOrder?.message} hint="ordre d'affichage">
        <Input
          type="number"
          {...register('sortOrder', { valueAsNumber: true })}
          min={1}
          max={999}
          error={!!errors.sortOrder}
          className="w-24"
        />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting} variant="primary" size="sm">
          {isSubmitting ? 'Enregistrement…' : initial?.id ? 'Enregistrer' : 'Créer'}
        </Button>
        <Button type="button" onClick={onCancel} variant="ghost" size="sm">
          <CloseIcon size={14} />
          Annuler
        </Button>
      </div>
    </form>
  );
}
