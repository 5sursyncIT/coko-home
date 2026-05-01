'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Field, Input, Select, Button } from '@/components/admin/form';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { CloseIcon, PlusIcon } from '@/components/icons';

interface User {
  id: string;
  email: string;
  role: 'admin' | 'editor';
  disabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  isMe: boolean;
}

const CreateSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(200),
  role: z.enum(['admin', 'editor']),
});
type CreateValues = z.infer<typeof CreateSchema>;

const PasswordSchema = z.object({
  password: z.string().min(8).max(200),
});
type PasswordValues = z.infer<typeof PasswordSchema>;

export function UsersManager({ users }: { users: User[] }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [, startTransition] = useTransition();
  const [resetFor, setResetFor] = useState<User | null>(null);

  const refresh = () => startTransition(() => router.refresh());

  const toggle = async (u: User) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disabled: !u.disabled }),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Action impossible');
      return;
    }
    toast.success(u.disabled ? 'Compte réactivé' : 'Compte désactivé');
    refresh();
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-paper-2 bg-white">
        <table className="min-w-full text-sm">
          <thead className="border-b border-paper-2 bg-paper">
            <tr className="text-left font-mono text-[11px] uppercase tracking-wider text-steel">
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Rôle</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Dernière connexion</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-2">
            {users.map((u) => (
              <tr key={u.id} className={u.disabled ? 'opacity-50' : ''}>
                <td className="px-4 py-3">
                  <div className="font-medium">{u.email}</div>
                  {u.isMe && (
                    <span className="font-mono text-[10px] text-ocre-deep uppercase">
                      C&apos;est moi
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="ck-tag">{u.role}</span>
                </td>
                <td className="px-4 py-3">
                  {u.disabled ? (
                    <span className="ck-tag ck-tag-low">Désactivé</span>
                  ) : (
                    <span className="ck-tag ck-tag-stock">Actif</span>
                  )}
                </td>
                <td className="px-4 py-3 text-steel text-[13px]">
                  {u.lastLoginAt
                    ? new Date(u.lastLoginAt).toLocaleDateString('fr-FR')
                    : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setResetFor(u)}>
                      Mot de passe
                    </Button>
                    <ConfirmDialog
                      trigger={
                        <Button variant={u.disabled ? 'success' : 'danger'} size="sm" disabled={u.isMe}>
                          {u.disabled ? 'Réactiver' : 'Désactiver'}
                        </Button>
                      }
                      title={u.disabled ? 'Réactiver ce compte ?' : 'Désactiver ce compte ?'}
                      description={
                        u.disabled
                          ? `${u.email} pourra à nouveau se connecter.`
                          : `${u.email} sera déconnecté et ne pourra plus se connecter.`
                      }
                      confirmLabel={u.disabled ? 'Réactiver' : 'Désactiver'}
                      variant={u.disabled ? 'primary' : 'danger'}
                      onConfirm={() => toggle(u)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding ? (
        <div className="rounded-lg border border-paper-2 bg-white p-5">
          <CreateUserForm onCancel={() => setAdding(false)} onCreated={() => { setAdding(false); refresh(); }} />
        </div>
      ) : (
        <Button variant="primary" onClick={() => setAdding(true)}>
          <PlusIcon size={16} />
          Inviter un utilisateur
        </Button>
      )}

      {resetFor && (
        <PasswordResetDialog
          user={resetFor}
          onClose={() => setResetFor(null)}
          onDone={() => {
            setResetFor(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}

function CreateUserForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateValues>({
    resolver: zodResolver(CreateSchema),
    defaultValues: { email: '', password: '', role: 'editor' },
  });

  const onSubmit = handleSubmit(async (values) => {
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Erreur');
      return;
    }
    toast.success('Utilisateur créé');
    onCreated();
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <h3
        className="font-display font-extrabold uppercase text-[16px]"
        style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
      >
        Nouvel utilisateur
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" required error={errors.email?.message}>
          <Input
            type="email"
            {...register('email')}
            placeholder="user@coko-home.sn"
            error={!!errors.email}
            autoFocus
          />
        </Field>
        <Field label="Rôle" required error={errors.role?.message}>
          <Select {...register('role')} error={!!errors.role}>
            <option value="editor">Éditeur</option>
            <option value="admin">Administrateur</option>
          </Select>
        </Field>
      </div>
      <Field
        label="Mot de passe initial"
        hint="8 caractères min — communique-le manuellement à l'utilisateur"
        required
        error={errors.password?.message}
      >
        <Input type="text" {...register('password')} placeholder="••••••••" error={!!errors.password} />
      </Field>
      <div className="flex gap-2 pt-2 border-t border-paper-2">
        <Button type="submit" disabled={isSubmitting} variant="primary" size="sm">
          {isSubmitting ? 'Création…' : 'Créer'}
        </Button>
        <Button type="button" onClick={onCancel} variant="ghost" size="sm">
          <CloseIcon size={14} />
          Annuler
        </Button>
      </div>
    </form>
  );
}

function PasswordResetDialog({
  user,
  onClose,
  onDone,
}: {
  user: User;
  onClose: () => void;
  onDone: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(PasswordSchema),
    defaultValues: { password: '' },
  });

  const onSubmit = handleSubmit(async ({ password }) => {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!data.ok) {
      toast.error(data.error?.message ?? 'Erreur');
      return;
    }
    toast.success(`Mot de passe de ${user.email} réinitialisé`);
    onDone();
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 backdrop-blur-sm">
      <div className="w-[92vw] max-w-md rounded-lg border border-paper-2 bg-white p-6 shadow-xl">
        <h3
          className="font-display font-extrabold uppercase text-[20px]"
          style={{ fontStretch: '75%', letterSpacing: '-0.01em' }}
        >
          Nouveau mot de passe
        </h3>
        <p className="mt-2 text-[13px] text-steel">
          pour <strong>{user.email}</strong> — communique-le manuellement.
        </p>
        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <Field label="Mot de passe" required error={errors.password?.message}>
            <Input
              type="text"
              {...register('password')}
              placeholder="••••••••"
              error={!!errors.password}
              autoFocus
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {isSubmitting ? '…' : 'Réinitialiser'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
