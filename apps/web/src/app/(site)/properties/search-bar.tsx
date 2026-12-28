'use client';

import { useState } from 'react';
import { SearchIcon } from '@/components/icons';
import { getPrices, HOME_TYPES } from '@/lib/search';
import type { Search } from '@/lib/search';

const TYPES = [
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
];

const BOX = 'flex-1 px-2 text-xs font-medium text-muted';
const INPUT =
  'mt-1 block w-full rounded bg-transparent text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40';

export function SearchBar({ search }: { search: Search }) {
  const [type, setType] = useState(search.type);

  return (
    <form
      action="/properties"
      className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 md:flex-row md:items-center"
    >
      <label className={BOX}>
        Location
        <input
          name="city"
          defaultValue={search.city}
          placeholder="Type a city, such as Kochi"
          className={INPUT}
        />
      </label>
      <label className={BOX}>
        Buy or rent
        <select
          name="type"
          value={type}
          onChange={(event) => setType(event.target.value)}
          className={INPUT}
        >
          <Options empty="Both" options={TYPES} />
        </select>
      </label>
      <label className={BOX}>
        Property type
        <select
          name="homeType"
          defaultValue={search.homeType}
          className={INPUT}
        >
          <Options empty="Any type" options={HOME_TYPES} />
        </select>
      </label>
      <label className={BOX}>
        Price range
        {/* A new key empties the box, because rent has other prices. */}
        <select
          key={type}
          name="price"
          defaultValue={type === search.type ? search.price : ''}
          className={INPUT}
        >
          <Options empty="Any price" options={getPrices(type)} />
        </select>
      </label>
      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-2xl bg-brand px-10 py-4 text-sm font-semibold text-white hover:bg-brand-dark"
      >
        <SearchIcon />
        Search
      </button>
    </form>
  );
}

function Options({
  empty,
  options,
}: {
  empty: string;
  options: { value: string; label: string }[];
}) {
  return (
    <>
      <option value="">{empty}</option>
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </>
  );
}
