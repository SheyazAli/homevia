import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FormError } from '@/components/form';
import { PropertyCard } from '@/components/property-card';
import { countOf } from '@/lib/format';
import { callProperty } from '@/lib/services';
import type { Property } from '@/lib/services';
import { getToken } from '@/lib/session';

export const metadata: Metadata = { title: 'Saved listings' };

export default async function SavedPage({
  searchParams,
}: PageProps<'/profile/saved'>) {
  const { type } = await searchParams;
  const answer = await callProperty<Property[]>('/saved', {
    token: await getToken(),
  });

  if (!answer.ok && answer.status === 401) {
    redirect('/login?next=/profile/saved');
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">Saved listings</h1>
      <p className="mt-2 mb-5 text-muted">
        Homes you have shortlisted for your next move.
      </p>
      {answer.ok ? (
        <SavedList
          saved={answer.data}
          type={type === 'sale' || type === 'rent' ? type : undefined}
        />
      ) : (
        <FormError message={answer.message} />
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6">
        <div>
          <p className="font-semibold">
            Keep exploring, your next home may be one search away.
          </p>
          <p className="mt-1 text-sm text-muted">
            Tap the heart on a property to save it here.
          </p>
        </div>
        <Link
          href="/properties"
          className="rounded-xl border border-line px-6 py-3 text-sm font-semibold hover:bg-page"
        >
          Explore properties
        </Link>
      </div>
    </>
  );
}

function SavedList({
  saved,
  type,
}: {
  saved: Property[];
  type?: 'sale' | 'rent';
}) {
  const shown = type ? saved.filter((home) => home.type === type) : saved;
  const tabs = [
    { label: `All saved · ${saved.length}`, href: '/profile/saved' },
    { label: 'For sale', href: '/profile/saved?type=sale', type: 'sale' },
    { label: 'For rent', href: '/profile/saved?type=rent', type: 'rent' },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.type === type ? 'page' : undefined}
            className={`rounded-xl border px-4 py-2.5 text-sm ${tab.type === type ? 'border-line bg-brand-soft font-semibold text-brand' : 'border-transparent bg-white text-muted'}`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      <p className="my-5 text-sm text-muted">
        {shown.length === 0
          ? 'No saved homes here yet.'
          : `Showing ${countOf(shown.length, 'saved home')}`}
      </p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((property) => (
          <PropertyCard key={property.id} property={property} saved />
        ))}
      </div>
    </>
  );
}
