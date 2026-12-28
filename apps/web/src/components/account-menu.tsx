'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CardIcon,
  ChatIcon,
  HeartIcon,
  HomeIcon,
  LogoutIcon,
  SwitchIcon,
  TicketIcon,
  UserIcon,
} from './icons';
import { logOut } from '@/lib/actions';

const MENUS = {
  buyer: {
    links: [
      { href: '/profile', label: 'Profile', icon: <UserIcon /> },
      {
        href: '/profile/saved',
        label: 'Saved Listings',
        icon: <HeartIcon filled={false} />,
      },
      { href: '/profile/tickets', label: 'Tickets', icon: <TicketIcon /> },
      { href: '/profile/chat', label: 'Chat', icon: <ChatIcon /> },
      { href: '/profile/payments', label: 'Payments', icon: <CardIcon /> },
    ],
    other: { href: '/seller/listings', label: 'Switch to selling' },
  },
  seller: {
    links: [
      { href: '/seller/listings', label: 'My Listings', icon: <HomeIcon /> },
      { href: '/seller/revenue', label: 'Revenue', icon: <CardIcon /> },
      { href: '/seller/tickets', label: 'Tickets', icon: <TicketIcon /> },
      { href: '/seller/chat', label: 'Chat', icon: <ChatIcon /> },
    ],
    other: { href: '/profile', label: 'Switch to buying' },
  },
};

export type Side = keyof typeof MENUS;

const ITEM =
  'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-sm';

export function AccountMenu({ side }: { side: Side }) {
  const { links, other } = MENUS[side];
  const path = usePathname();

  return (
    <nav
      aria-label="Account menu"
      className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1"
    >
      {links.map(({ href, label, icon }) => {
        // Every other link starts with /profile, so that one must match fully.
        const active =
          href === '/profile'
            ? path === href || path === '/profile/edit'
            : path.startsWith(href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`${ITEM} ${active ? 'border-line bg-brand-soft font-semibold text-brand' : 'border-transparent font-medium hover:bg-page'}`}
          >
            {icon}
            {label}
          </Link>
        );
      })}
      <Link
        href={other.href}
        className={`${ITEM} border-transparent font-medium hover:bg-page`}
      >
        <SwitchIcon />
        {other.label}
      </Link>
      <form action={logOut}>
        <button
          type="submit"
          className={`${ITEM} border-transparent font-medium text-red-600 hover:bg-red-50`}
        >
          <LogoutIcon />
          Logout
        </button>
      </form>
    </nav>
  );
}
