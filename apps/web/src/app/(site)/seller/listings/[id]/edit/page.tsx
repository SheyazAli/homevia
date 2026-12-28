import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { FormError } from '@/components/form';
import { callProperty } from '@/lib/services';
import type { Listing } from '@/lib/services';
import { getToken } from '@/lib/session';
import { ListingForm } from '../../listing-form';

export const metadata: Metadata = { title: 'Edit listing' };

export default async function EditListingPage({
  params,
}: PageProps<'/seller/listings/[id]/edit'>) {
  const { id } = await params;
  const answer = await callProperty<Listing>(
    `/properties/mine/${encodeURIComponent(id)}`,
    { token: await getToken() },
  );

  if (!answer.ok && answer.status === 401) {
    redirect('/login?next=/seller/listings');
  }

  if (!answer.ok && answer.status === 404) {
    notFound();
  }

  if (!answer.ok) {
    return <FormError message={answer.message} />;
  }

  const { title, city } = answer.data;

  return (
    <>
      <h1 className="text-3xl font-semibold">Edit Listing</h1>
      <p className="mt-2 mb-5 break-words text-muted">
        {city ? `${title} · ${city}` : title}
      </p>
      <ListingForm listing={answer.data} />
    </>
  );
}
