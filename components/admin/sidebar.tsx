'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '@/components/logo';
import type { JwtPayload } from '@/lib/jwt';

const NAV = [
  { href: '/admin', label: 'Tableau de bord', exact: true },
  { href: '/admin/produits', label: 'Produits' },
  { href: '/admin/categories', label: 'Catégories' },
  { href: '/admin/devis', label: 'Devis' },
  { href: '/admin/clients', label: 'Clients' },
  { href: '/admin/metriques', label: 'Métriques' },
  { href: '/admin/parametres', label: 'Paramètres' },
  { href: '/admin/utilisateurs', label: 'Utilisateurs' },
] as const;

export function AdminSidebar({ admin }: { admin: JwtPayload }) {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <aside className="flex w-64 flex-col bg-ocre-deep text-paper">
      <div className="border-b border-paper/10 p-4">
        <Link
          href="/admin"
          className="inline-flex items-center"
          aria-label="Coko-Home Admin"
        >
          <Logo size="md" inverse />
        </Link>
        <div className="mt-2 font-mono text-[10px] uppercase tracking-widest text-paper/60">
          {'// BACK-OFFICE'}
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {NAV.map((item) => {
          const active = isActive(item.href, 'exact' in item ? item.exact : false);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`block rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
                active
                  ? 'bg-white text-ocre-deep shadow-sm'
                  : 'text-paper/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-paper/10 p-4">
        <p className="truncate text-xs font-medium text-paper">{admin.email}</p>
        <p className="font-mono text-[10px] uppercase tracking-wider text-paper/55">
          {admin.role}
        </p>
        <button
          onClick={handleLogout}
          className="mt-3 w-full rounded-lg border border-paper/20 px-3 py-2 text-left text-[13px] text-paper hover:border-paper/40 hover:bg-white/10 transition-colors"
        >
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
