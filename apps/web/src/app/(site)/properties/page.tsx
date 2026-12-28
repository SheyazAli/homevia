import type { Metadata } from 'next';
import Link from 'next/link';
import { PropertyCard } from '@/components/property-card';
import { getSavedIds } from '@/lib/saved';
import { callProperty } from '@/lib/services';
import type { Property } from '@/lib/services';
import { getPropertiesPath, readSearch } from '@/lib/search';
import { SearchBar } from './search-bar';

export const metadata: Metadata = { title: 'Properties' };

export default async function PropertiesPage({
  searchParams,
}: PageProps<'/properties'>) {
  const search = readSearch(await searchParams);
  const path = getPropertiesPath(search);

  const [answer, savedIds] = await Promise.all([
    callProperty<Property[]>(path),
    getSavedIds(),
  ]);

  return (
    <>
      {/* A new key refills the boxes when another search is opened. */}
      <SearchBar key={path} search={search} />

      <h1 className="mt-8 text-4xl font-semibold">Explore Properties</h1>
      <p className="mt-2 text-muted">
        Discover properties that match your lifestyle and budget.
      </p>

      {answer.ok ? (
        <Results
          properties={answer.data}
          savedIds={savedIds}
          city={search.city}
          searched={path !== '/properties'}
        />
      ) : (
        <p role="alert" className="mt-8 rounded-2xl bg-red-50 p-6 text-red-700">
          {answer.message}
        </p>
      )}
    </>
  );
}

function Results({
  properties,
  savedIds,
  city,
  searched,
}: {
  properties: Property[];
  savedIds: Set<string>;
  city: string;
  searched: boolean;
}) {
  const place = city ? ` in ${city}` : '';

  if (properties.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-line bg-white p-12 text-center">
        <p className="font-semibold">No properties found{place}.</p>
        {searched && (
          <Link
            href="/properties"
            className="mt-3 inline-block text-sm font-semibold text-brand"
          >
            See all properties
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <p className="mt-8 mb-4 text-sm font-semibold">
        Showing {properties.length}{' '}
        {properties.length === 1 ? 'property' : 'properties'}
        {place}
      </p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {properties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            saved={savedIds.has(property.id)}
          />
        ))}
      </div>
    </>
  );
}
