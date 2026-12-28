import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FormError } from '@/components/form';
import { PropertyPhoto } from '@/components/property-photo';
import { countOf, formatArea, formatPrice } from '@/lib/format';
import { callProperty } from '@/lib/services';
import type { Listing } from '@/lib/services';
import { getToken } from '@/lib/session';
import { RemoveButton } from './remove-button';

export const metadata: Metadata = { title: 'My listings' };

const MESSAGES: Record<string, string> = {
  live: 'Your listing is saved, and buyers can see it.',
  draft: 'Your draft is saved. Only you can see it.',
  removed: 'Your listing is removed.',
};

export default async function MyListingsPage({
  searchParams,
}: PageProps<'/seller/listings'>) {
  const { done } = await searchParams;
  const message = typeof done === 'string' ? MESSAGES[done] : undefined;
  const answer = await callProperty<Listing[]>('/properties/mine', {
    token: await getToken(),
  });

  if (!answer.ok && answer.status === 401) {
    redirect('/login?next=/seller/listings');
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">My Listings</h1>
          <p className="mt-2 text-muted">View and edit listings</p>
        </div>
        <Link
          href="/seller/listings/new"
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Add listing
        </Link>
      </div>

      {message && (
        <output className="mb-5 block rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          {message}
        </output>
      )}

      {!answer.ok && <FormError message={answer.message} />}
      {answer.ok && answer.data.length === 0 && (
        <p className="rounded-3xl border border-line bg-white p-8 text-muted">
          You have no listings yet. Add your first property to sell or rent it.
        </p>
      )}
      {answer.ok && (
        <div className="grid gap-5 xl:grid-cols-2">
          {answer.data.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </>
  );
}

function ListingCard({ listing }: { listing: Listing }) {
  const { id, title, city, price, type, draft } = listing;
  const status = draft ? 'Draft' : type === 'sale' ? 'For sale' : 'For rent';
  const facts = [
    listing.bedrooms && countOf(listing.bedrooms, 'bed'),
    listing.bathrooms && countOf(listing.bathrooms, 'bath'),
    listing.area && formatArea(listing.area),
    listing.furnishing,
  ].filter(Boolean);

  return (
    <article className="flex flex-col rounded-3xl border border-line bg-white p-6">
      <h2 className="text-xl font-semibold break-words">{title}</h2>
      <p className="mt-2 mb-4 text-sm break-words text-muted">
        {city ? `${city} · ${status}` : status}
      </p>
      <div className="relative h-56 overflow-hidden rounded-2xl">
        <PropertyPhoto
          id={id}
          photo={listing.photos[0]}
          sizes="(min-width: 1280px) 35vw, 100vw"
        />
      </div>
      <p className="mt-4 text-xl font-semibold text-brand">
        {price ? formatPrice(price, type) : 'No price yet'}
      </p>
      <p className="mt-2 mb-5 text-sm font-medium first-letter:uppercase">
        {facts.join(' · ')}
      </p>
      <div className="mt-auto flex flex-wrap justify-end gap-3">
        {!draft && (
          <Link
            href={`/properties/${id}`}
            aria-label={`View ${title}`}
            className="rounded-xl border border-line px-7 py-3 text-sm font-semibold hover:bg-page"
          >
            View
          </Link>
        )}
        <Link
          href={`/seller/listings/${id}/edit`}
          aria-label={`Edit ${title}`}
          className="rounded-xl border border-line px-7 py-3 text-sm font-semibold text-green-700 hover:bg-green-50"
        >
          Edit
        </Link>
        <RemoveButton id={id} title={title} />
      </div>
    </article>
  );
}
