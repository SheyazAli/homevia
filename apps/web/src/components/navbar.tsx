import Link from 'next/link';
import { getToken } from '@/lib/session';
import { BellIcon, UserIcon } from './icons';
import { Logo } from './logo';
import { NavLinks } from './nav-links';

// On the home page, the bar has no background of its own.
export async function Navbar({ overPhoto = false }: { overPhoto?: boolean }) {
  const loggedIn = Boolean(await getToken());
  const button = overPhoto ? 'rounded-full bg-white p-2' : '';

  return (
    <header className={overPhoto ? '' : 'border-b border-line bg-white'}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-10 gap-y-3 px-5 py-5">
        <Link href="/">
          <Logo white={overPhoto} />
        </Link>
        <nav className="order-last flex w-full gap-6 overflow-x-auto [scrollbar-width:none] text-sm md:order-none md:w-auto md:gap-8">
          <NavLinks />
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <button
            type="button"
            disabled
            aria-label="Notifications (coming soon)"
            title="Notifications are coming soon"
            className={button}
          >
            <BellIcon />
          </button>
          {loggedIn ? (
            <Link href="/profile" aria-label="My profile" className={button}>
              <UserIcon />
            </Link>
          ) : (
            <Link
              href="/login"
              className={`text-sm font-semibold text-brand ${overPhoto ? 'rounded-full bg-white px-5 py-2' : ''}`}
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
