import { getProfile } from '@/lib/profile';
import { AccountMenu } from './account-menu';
import type { Side } from './account-menu';

// The side card with the menu, shared by the buyer and seller dashboards.
export async function AccountPage({
  side,
  children,
}: {
  side: Side;
  children: React.ReactNode;
}) {
  const answer = await getProfile(
    side === 'seller' ? '/seller/listings' : '/profile',
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[260px_1fr]">
      <aside className="rounded-3xl border border-line bg-white p-5 lg:min-h-[600px]">
        {answer.ok && (
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand uppercase"
            >
              {answer.data.firstName.charAt(0)}
              {answer.data.lastName.charAt(0)}
            </span>
            <p className="min-w-0 font-semibold break-words">
              {answer.data.firstName} {answer.data.lastName}
            </p>
          </div>
        )}
        <p className="mt-5 mb-2 text-xs font-semibold tracking-wider text-muted uppercase">
          {side === 'seller' ? 'Seller menu' : 'Buyer menu'}
        </p>
        <AccountMenu side={side} />
        <p className="mt-5 text-xs text-muted">
          Your {side === 'seller' ? 'properties' : 'home'}, thoughtfully
          managed.
        </p>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
