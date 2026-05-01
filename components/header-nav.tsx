'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/', label: 'Accueil' },
  { href: '/catalogue', label: 'Catalogue' },
  { href: '/devis', label: 'Devis' },
  { href: '/a-propos', label: 'À propos' },
  { href: '/contact', label: 'Contact' },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav() {
  const pathname = usePathname() ?? '/';
  return (
    <nav className="hidden md:flex flex-1 gap-0.5">
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`relative px-3.5 py-2.5 rounded text-[14px] font-semibold transition-colors ${
              active
                ? 'text-ocre-deep'
                : 'text-charcoal hover:text-ocre-deep hover:bg-paper-2'
            }`}
          >
            {item.label}
            {active && (
              <span
                aria-hidden
                className="absolute left-3.5 right-3.5 -bottom-0.5 h-[3px] rounded-full bg-ocre-deep"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
