import Image from 'next/image';
import Link from 'next/link';
import { Logo } from '@/components/logo';

// The photo side is shared: only the form changes between sign-up and login.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="relative hidden lg:block lg:w-[44%]">
        <Image
          src="/images/auth-house.webp"
          alt=""
          fill
          priority
          sizes="44vw"
          className="object-cover object-right"
        />
        <Link
          href="/"
          className="absolute top-10 left-10 rounded-2xl bg-white px-8 py-6"
        >
          <Logo />
        </Link>
        <div className="absolute inset-x-0 bottom-0 bg-night/70 px-11 py-16 text-white">
          <span className="block h-0.5 w-14 bg-bronze" />
          <p className="mt-4 text-xs font-semibold text-[#f0cfae] uppercase">
            A home that feels like yours
          </p>
          <p className="mt-3 text-4xl font-semibold">Find your next chapter.</p>
          <p className="mt-3 max-w-md">
            Thoughtful properties and a simpler way to find the place you will
            love.
          </p>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-4 py-10 sm:p-10">
        <Link href="/" className="lg:hidden">
          <Logo />
        </Link>
        <div className="w-full max-w-2xl rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-12">
          {children}
        </div>
      </main>
    </div>
  );
}
