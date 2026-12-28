import type { Metadata } from 'next';
import { ListingForm } from '../listing-form';

export const metadata: Metadata = { title: 'Add listing' };

export default function AddListingPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Add Listing</h1>
      <p className="mt-2 mb-5 text-muted">
        Add photos and property details to publish a new listing.
      </p>
      <ListingForm />
    </>
  );
}
