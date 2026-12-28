'use client';

import { useState } from 'react';
import { EyeIcon } from './icons';

export const INPUT =
  'w-full rounded-xl border border-line bg-white px-4 py-3.5 text-sm outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20';

interface FieldProps extends React.ComponentProps<'input'> {
  label: string;
  name: string;
}

export function Field({ label, name, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <input id={name} name={name} required className={INPUT} {...input} />
    </div>
  );
}

export function PasswordField({ label, name, ...input }: FieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          required
          type={visible ? 'text' : 'password'}
          className={`${INPUT} pr-12`}
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 px-4"
        >
          <EyeIcon crossed={visible} />
        </button>
      </div>
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  return (
    <p
      role="alert"
      className={
        message ? 'rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700' : ''
      }
    >
      {message}
    </p>
  );
}

export function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
    >
      {pending ? 'Please wait…' : children}
    </button>
  );
}
