import type { Metadata } from 'next';
import Link from 'next/link';
import { FormError } from '@/components/form';
import { getProfile } from '@/lib/profile';

export const metadata: Metadata = { title: 'My profile' };

export default async function ProfilePage({
  searchParams,
}: PageProps<'/profile'>) {
  const [answer, { saved }] = await Promise.all([
    getProfile('/profile'),
    searchParams,
  ]);

  return (
    <>
      <h1 className="text-3xl font-semibold">My Profile</h1>
      <p className="mt-2 mb-5 text-muted">
        The details linked to your Homevia account.
      </p>
      {answer.ok ? (
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
          {saved && (
            <output className="mb-5 block rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
              Your changes are saved.
            </output>
          )}
          <dl className="grid gap-5 sm:grid-cols-2">
            <Detail label="First name">{answer.data.firstName}</Detail>
            <Detail label="Last name">{answer.data.lastName}</Detail>
            <Detail label="Email address">{answer.data.email}</Detail>
            <Detail label="Phone number">{answer.data.phone}</Detail>
          </dl>
          <div className="mt-8 flex justify-end">
            <Link
              href="/profile/edit"
              className="rounded-xl bg-brand px-8 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Edit profile
            </Link>
          </div>
        </div>
      ) : (
        <FormError message={answer.message} />
      )}
    </>
  );
}

function Detail({ label, children }: { label: string; children: string }) {
  return (
    <div className="min-w-0">
      <dt className="mb-2 text-sm font-semibold">{label}</dt>
      <dd className="rounded-xl border border-line px-4 py-3 text-sm break-words">
        {children}
      </dd>
    </div>
  );
}
