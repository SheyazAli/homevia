'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/properties', label: 'Properties' },
  { href: '/seller/listings', label: 'Sell Property' },
  { href: '/about', label: 'About us' },
  { href: '/contact', label: 'Contact' },
];

export function NavLinks() {
  const path = usePathname();

  return LINKS.map(({ href, label }) => {
    const active =
      href === '/' ? path === '/' : path.startsWith(`/${href.split('/')[1]}`);

    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? 'page' : undefined}
        className={`whitespace-nowrap ${active ? 'font-semibold text-brand' : 'font-medium hover:text-brand'}`}
      >
        {label}
      </Link>
    );
  });
}
