'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import {
  Field,
  FormError,
  PasswordField,
  SubmitButton,
} from '@/components/form';
import { editProfile } from '@/lib/actions';
import type { Profile } from '@/lib/services';

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(editProfile, {});

  return (
    <form
      action={action}
      className="space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="First name"
          name="firstName"
          autoComplete="given-name"
          defaultValue={state.values?.firstName ?? profile.firstName}
        />
        <Field
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          defaultValue={state.values?.lastName ?? profile.lastName}
        />
        <Field
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email ?? profile.email}
        />
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={state.values?.phone ?? profile.phone}
        />
      </div>

      <p className="border-t border-line pt-5 text-sm text-muted">
        Your current password is only needed to change your email or password.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <PasswordField
          label="Current password"
          name="currentPassword"
          required={false}
          autoComplete="current-password"
        />
        <PasswordField
          label="New password"
          name="newPassword"
          required={false}
          placeholder="Enter a new password"
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm password"
          name="confirmPassword"
          required={false}
          placeholder="Re-enter new password"
          autoComplete="new-password"
        />
      </div>

      <FormError message={state.error} />

      <div className="flex justify-end gap-3">
        <Link
          href="/profile"
          className="rounded-xl border border-line px-8 py-3 text-sm font-semibold hover:bg-page"
        >
          Cancel
        </Link>
        <div className="w-44">
          <SubmitButton pending={pending}>Save changes</SubmitButton>
        </div>
      </div>
    </form>
  );
}
