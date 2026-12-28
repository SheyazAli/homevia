import type { Metadata } from 'next';
import Link from 'next/link';
import { SignUpForm } from './sign-up-form';

export const metadata: Metadata = { title: 'Sign up' };

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Create Your Account</h1>
      <p className="mt-2 mb-5 text-sm text-muted">
        Join Homevia to save homes and plan your next move.
      </p>
      <SignUpForm />
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-brand">
          Login
        </Link>
      </p>
    </>
  );
}
