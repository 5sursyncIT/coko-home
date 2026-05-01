import { prisma } from '@/lib/db';
import { getCurrentAdmin } from '@/lib/auth-server';
import { UsersManager } from './users-manager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const [users, me] = await Promise.all([
    prisma.adminUser.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        disabledAt: true,
        lastLoginAt: true,
        createdAt: true,
      },
    }),
    getCurrentAdmin(),
  ]);

  return (
    <div>
      <div className="ck-eyebrow text-ocre-deep">{'// Accès'}</div>
      <h1 className="ck-display mt-1.5 text-[32px] sm:text-[40px] text-charcoal">
        Utilisateurs admin.
      </h1>
      <p className="mt-2 text-[14px] text-steel">
        Tous les comptes ayant accès à ce back-office. Désactiver un compte le déconnecte.
      </p>
      <div className="mt-8">
        <UsersManager
          users={users.map((u) => ({
            id: u.id,
            email: u.email,
            role: u.role as 'admin' | 'editor',
            disabled: u.disabledAt !== null,
            lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
            createdAt: u.createdAt.toISOString(),
            isMe: me?.sub === u.id,
          }))}
        />
      </div>
    </div>
  );
}
