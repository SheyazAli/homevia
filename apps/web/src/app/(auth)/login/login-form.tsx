'use client';

import { useActionState } from 'react';
import {
  Field,
  FormError,
  PasswordField,
  SubmitButton,
} from '@/components/form';
import { GoogleButton } from '@/components/google-button';
import { login } from '@/lib/actions';

// "next" is the page to open after login, such as /profile.
export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Email Address"
        name="email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        defaultValue={state.values?.email}
      />
      <PasswordField
        label="Password"
        name="password"
        placeholder="Your password"
        autoComplete="current-password"
      />
      <FormError message={state.error} />
      <SubmitButton pending={pending}>Login</SubmitButton>
      <GoogleButton>Login with Google</GoogleButton>
    </form>
  );
}
