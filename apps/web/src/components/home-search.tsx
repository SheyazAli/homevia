'use client';

import { useState } from 'react';
import { getPrices, HOME_TYPES } from '@/lib/search';
import { HomeIcon, PinIcon, SearchIcon } from './icons';

const TABS = [
  { value: 'sale', label: 'Buy' },
  { value: 'rent', label: 'Rent' },
];

export function HomeSearch() {
  const [type, setType] = useState('sale');

  return (
    <form action="/properties">
      <fieldset className="mb-1.5 ml-4 flex gap-2">
        <legend className="sr-only">I want to</legend>
        {TABS.map(({ value, label }) => (
          <label
            key={value}
            className="cursor-pointer rounded-full bg-white/80 px-7 py-2 text-sm font-medium text-muted has-checked:bg-white has-checked:font-semibold has-checked:text-ink has-focus-visible:ring-2 has-focus-visible:ring-brand"
          >
            <input
              type="radio"
              name="type"
              value={value}
              checked={type === value}
              onChange={() => setType(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="grid items-end gap-4 rounded-2xl bg-white/93 p-5 md:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_auto]">
        <Box label="Location" icon={<PinIcon />}>
          <input
            name="city"
            placeholder="Enter a city"
            className="w-full bg-transparent outline-none placeholder:text-muted"
          />
        </Box>
        <Box label="Property Type" icon={<HomeIcon />}>
          <Options
            name="homeType"
            empty="Select property type"
            options={HOME_TYPES}
          />
        </Box>
        <Box label="Price" icon="₹">
          {/* A new key empties the box, because rent has other prices. */}
          <Options
            key={type}
            name="price"
            empty="Select price range"
            options={getPrices(type)}
          />
        </Box>
        <button
          type="submit"
          className="flex items-center justify-center gap-2.5 rounded-full bg-brand px-10 py-4 text-sm font-semibold whitespace-nowrap text-white hover:bg-brand-dark md:col-span-3 xl:col-span-1"
        >
          <SearchIcon />
          Search Properties
        </button>
      </div>
    </form>
  );
}

function Box({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0 text-xs font-semibold">
      {label}
      <span className="mt-2 flex h-14 items-center gap-3 rounded-full border border-line bg-white px-5 text-sm font-normal focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
        <span className="flex w-5 shrink-0 justify-center font-semibold text-muted">
          {icon}
        </span>
        {children}
      </span>
    </label>
  );
}

function Options({
  name,
  empty,
  options,
}: {
  name: string;
  empty: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      name={name}
      defaultValue=""
      className="w-full cursor-pointer bg-transparent outline-none"
    >
      <option value="">{empty}</option>
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
