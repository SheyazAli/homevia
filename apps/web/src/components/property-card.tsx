import Link from 'next/link';
import { countOf, formatArea, formatPrice } from '@/lib/format';
import type { Property } from '@/lib/services';
import { PropertyPhoto } from './property-photo';
import { SaveButton } from './save-button';
import { TypeBadge } from './type-badge';

// Without "saved", the card has no heart, as in My Listings.
export function PropertyCard({
  property,
  saved,
}: {
  property: Property;
  saved?: boolean;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
      <div className="relative h-52 overflow-hidden rounded-3xl">
        <PropertyPhoto
          id={property.id}
          photo={property.photos[0]}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        />
        <div className="absolute inset-x-4 top-4 flex items-center justify-between">
          <TypeBadge type={property.type} />
          {saved !== undefined && (
            <SaveButton
              propertyId={property.id}
              title={property.title}
              saved={saved}
            />
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3 font-semibold">
          <h2 className="min-w-0 break-words">{property.title}</h2>
          <p className="whitespace-nowrap">
            {formatPrice(property.price, property.type)}
          </p>
        </div>
        <p className="mt-1 text-sm break-words text-muted">{property.city}</p>
        <p className="mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {property.bedrooms && (
            <span>{countOf(property.bedrooms, 'bed')}</span>
          )}
          {property.bathrooms && (
            <span>{countOf(property.bathrooms, 'bath')}</span>
          )}
          {property.area && <span>{formatArea(property.area)}</span>}
          {property.furnishing && (
            <span className="capitalize">{property.furnishing}</span>
          )}
        </p>
        <Link
          href={`/properties/${property.id}`}
          aria-label={`View details of ${property.title}`}
          className="mt-auto rounded-xl bg-brand-soft py-2 text-center text-sm font-semibold text-brand hover:bg-brand hover:text-white"
        >
          View details
        </Link>
      </div>
    </article>
  );
}
