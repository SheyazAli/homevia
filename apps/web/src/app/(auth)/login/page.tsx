import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Login' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { created, next } = await searchParams;

  return (
    <>
      <h1 className="text-3xl font-semibold">Welcome Back</h1>
      <p className="mt-2 mb-5 text-sm text-muted">
        Log in to continue finding your next home.
      </p>
      {created === 'yes' && (
        <p className="mb-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
          Your account is ready. Please log in.
        </p>
      )}
      <LoginForm next={typeof next === 'string' ? next : ''} />
      <p className="mt-6 text-center text-sm text-muted">
        New to Homevia?{' '}
        <Link href="/sign-up" className="font-semibold text-brand">
          Sign Up
        </Link>
      </p>
    </>
  );
}
