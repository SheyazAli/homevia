import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <Link
        href="/properties"
        className="mt-4 inline-block font-semibold text-brand"
      >
        See all properties
      </Link>
    </div>
  );
}
