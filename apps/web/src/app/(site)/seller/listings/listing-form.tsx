'use client';

import Link from 'next/link';
import { startTransition, useActionState, useState } from 'react';
import { Field, FormError, INPUT, SubmitButton } from '@/components/form';
import { saveListing } from '@/lib/listing-actions';
import { HOME_TYPES } from '@/lib/search';
import type { Listing } from '@/lib/services';
import { PhotoPicker } from './photo-picker';

const TYPES = [
  { value: 'sale', label: 'For sale' },
  { value: 'rent', label: 'For rent' },
];

const FURNISHINGS = [
  { value: 'furnished', label: 'Furnished' },
  { value: 'semi-furnished', label: 'Semi-furnished' },
  { value: 'unfurnished', label: 'Not furnished' },
];

const ROOM_COUNTS = Array.from({ length: 10 }, (_, index) => ({
  value: String(index + 1),
  label: String(index + 1),
}));

const PLAIN_BUTTON =
  'rounded-xl border border-line px-7 py-3 text-sm font-semibold hover:bg-page disabled:opacity-60';

// Without a listing, the form adds a new one.
export function ListingForm({ listing }: { listing?: Listing }) {
  const [state, action, pending] = useActionState(
    saveListing.bind(null, listing?.id),
    {},
  );
  const [type, setType] = useState<string>(listing?.type ?? 'sale');
  const published = listing !== undefined && !listing.draft;
  const forRent = type === 'rent';

  // Sent this way, the form keeps its text and photos after a mistake.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The button is needed too: it says if this is a draft.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget, button);
    startTransition(() => action(form));
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8"
    >
      <PhotoPicker saved={listing?.photos ?? []} />
      <Choice
        legend="I want to list it"
        name="type"
        options={TYPES}
        defaultValue={type}
        onChange={setType}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Property title"
          name="title"
          maxLength={100}
          defaultValue={listing?.title}
          placeholder="e.g. The Aranya Residences"
        />
        <Select
          label="Property type"
          name="homeType"
          options={HOME_TYPES}
          defaultValue={listing?.homeType}
        />
        <Field
          label={forRent ? 'Rent per month (₹)' : 'Price (₹)'}
          name="price"
          type="number"
          min={1}
          step={1}
          defaultValue={listing?.price}
          placeholder={forRent ? 'e.g. 42000' : 'e.g. 6500000'}
        />
        {forRent && (
          <Field
            label="Deposit (₹)"
            name="deposit"
            type="number"
            min={0}
            step={1}
            defaultValue={listing?.deposit}
            placeholder="e.g. 100000 (0 for no deposit)"
          />
        )}
        <Field
          label="City"
          name="city"
          defaultValue={listing?.city}
          placeholder="e.g. Kochi"
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Select
          label="Bedrooms"
          name="bedrooms"
          options={ROOM_COUNTS}
          defaultValue={listing?.bedrooms}
        />
        <Select
          label="Bathrooms"
          name="bathrooms"
          options={ROOM_COUNTS}
          defaultValue={listing?.bathrooms}
        />
        <Field
          label="Area (sq ft)"
          name="area"
          type="number"
          min={1}
          max={1000000}
          step={1}
          defaultValue={listing?.area}
          placeholder="e.g. 1840"
        />
        <Select
          label="Furnishing"
          name="furnishing"
          options={FURNISHINGS}
          defaultValue={listing?.furnishing}
        />
      </div>
      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-semibold"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          maxLength={2000}
          defaultValue={listing?.description}
          placeholder="Describe the property, its standout features and nearby amenities."
          className={INPUT}
        />
      </div>
      <FormError message={state.error} />
      <div className="flex flex-wrap justify-end gap-3">
        <Link href="/seller/listings" className={PLAIN_BUTTON}>
          Cancel
        </Link>
        {!published && (
          <button
            type="submit"
            name="draft"
            value="yes"
            formNoValidate // a draft can miss details
            disabled={pending}
            className={PLAIN_BUTTON}
          >
            Save Draft
          </button>
        )}
        <div className="w-40">
          <SubmitButton pending={pending}>
            {published ? 'Save Changes' : 'Publish'}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

// A row of buttons where exactly one is chosen.
function Choice({
  legend,
  name,
  options,
  defaultValue,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue: string;
  onChange?: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex rounded-xl bg-page p-1">
        {options.map(({ value, label }) => (
          <label
            key={value}
            className="flex flex-1 cursor-pointer items-center justify-center rounded-lg px-1 py-2.5 text-center text-sm font-medium text-muted has-checked:bg-white has-checked:text-ink has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-brand"
          >
            <input
              type="radio"
              name={name}
              value={value}
              defaultChecked={value === defaultValue}
              onChange={() => onChange?.(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Select({
  label,
  name,
  options,
  defaultValue = '',
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string | number;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required
        defaultValue={defaultValue}
        className={INPUT}
      >
        <option value="" disabled>
          Choose
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
