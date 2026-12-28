import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PinIcon } from '@/components/icons';
import { PropertyPhoto } from '@/components/property-photo';
import { SaveButton } from '@/components/save-button';
import { TypeBadge } from '@/components/type-badge';
import { formatArea, formatPrice } from '@/lib/format';
import { getSavedIds } from '@/lib/saved';
import { callProperty } from '@/lib/services';
import type { Property } from '@/lib/services';

export const metadata: Metadata = { title: 'Property details' };

export default async function PropertyPage({
  params,
}: PageProps<'/properties/[id]'>) {
  const { id } = await params;
  const [answer, savedIds] = await Promise.all([
    callProperty<Property>(`/properties/${encodeURIComponent(id)}`),
    getSavedIds(),
  ]);

  if (!answer.ok && answer.status === 404) {
    notFound();
  }

  if (!answer.ok) {
    return (
      <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-700">
        {answer.message}
      </p>
    );
  }

  const property = answer.data;
  const [cover, ...otherPhotos] = property.photos;

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/properties">Properties</Link> /{' '}
        <span className="font-semibold text-ink">{property.city}</span>
      </nav>

      <div className="mt-4 mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold break-words">
            {property.title}
          </h1>
          <p className="mt-2 flex items-center gap-1 text-muted">
            <span className="text-bronze">
              <PinIcon />
            </span>
            {property.city}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <TypeBadge type={property.type} />
          <SaveButton
            propertyId={property.id}
            title={property.title}
            saved={savedIds.has(property.id)}
          />
        </div>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
        <div>
          <div className="relative h-72 overflow-hidden rounded-3xl sm:h-[420px]">
            <PropertyPhoto
              id={property.id}
              photo={cover}
              sizes="(min-width: 1024px) 60vw, 100vw"
            />
          </div>
          {otherPhotos.length > 0 && (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {otherPhotos.map((photo, index) => (
                <li
                  key={photo}
                  className="relative h-28 overflow-hidden rounded-2xl"
                >
                  <a href={`/photos/${photo}`} target="_blank" rel="noreferrer">
                    <Image
                      src={`/photos/${photo}`}
                      alt={`Photo ${index + 2} of ${property.title}`}
                      fill
                      sizes="(min-width: 1024px) 15vw, 50vw"
                      className="object-cover"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {property.description && (
            <section className="mt-7">
              <h2 className="text-xl font-semibold">About this property</h2>
              <p className="mt-2 break-words whitespace-pre-line text-muted">
                {property.description}
              </p>
            </section>
          )}
        </div>

        <section className="rounded-3xl border border-line bg-white p-6">
          <h2 className="text-xs font-semibold text-muted uppercase">
            {property.type === 'sale' ? 'Listed price' : 'Monthly rent'}
          </h2>
          <p className="mt-1 text-4xl font-semibold">
            {formatPrice(property.price, property.type)}
          </p>
          <dl className="mt-6 space-y-4 border-t border-line pt-5 text-sm">
            <Row label="Exact price">{inRupees(property.price)}</Row>
            {property.deposit !== undefined && (
              <Row label="Deposit">{inRupees(property.deposit)}</Row>
            )}
            <Row label="Property type">
              {property.homeType && (
                <span className="capitalize">{property.homeType}</span>
              )}
            </Row>
            <Row label="Area">{property.area && formatArea(property.area)}</Row>
            <Row label="Bedrooms">{property.bedrooms}</Row>
            <Row label="Bathrooms">{property.bathrooms}</Row>
            <Row label="Furnishing">
              {property.furnishing && (
                <span className="capitalize">{property.furnishing}</span>
              )}
            </Row>
            <Row label="City">{property.city}</Row>
          </dl>
        </section>
      </div>
    </>
  );
}

function inRupees(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// A detail that the seller did not give is left out.
function Row({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) {
  if (!children) {
    return null;
  }

  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 font-medium break-words">{children}</dd>
    </div>
  );
}
