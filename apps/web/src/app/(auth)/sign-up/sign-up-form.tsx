'use client';

import { useActionState } from 'react';
import {
  Field,
  FormError,
  PasswordField,
  SubmitButton,
} from '@/components/form';
import { GoogleButton } from '@/components/google-button';
import { signUp } from '@/lib/actions';

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {});

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="First Name"
          name="firstName"
          placeholder="Your first name"
          autoComplete="given-name"
          defaultValue={state.values?.firstName}
        />
        <Field
          label="Last Name"
          name="lastName"
          placeholder="Your last name"
          autoComplete="family-name"
          defaultValue={state.values?.lastName}
        />
        <Field
          label="Email Address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          defaultValue={state.values?.email}
        />
        <Field
          label="Phone Number"
          name="phone"
          type="tel"
          placeholder="+91 98765 43210"
          autoComplete="tel"
          defaultValue={state.values?.phone}
        />
        <PasswordField
          label="Password"
          name="password"
          placeholder="Create a password"
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm Password"
          name="confirmPassword"
          placeholder="Re-enter your password"
          autoComplete="new-password"
        />
      </div>
      <FormError message={state.error} />
      <SubmitButton pending={pending}>Sign Up</SubmitButton>
      <GoogleButton>Sign Up with Google</GoogleButton>
    </form>
  );
}
