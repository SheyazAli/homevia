import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-auto bg-night text-sm text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-white">HOMEVIA</p>
          <p className="mt-5 max-w-xs">
            Find a place that feels like yours. Thoughtfully selected homes,
            made easier with intelligent search.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="font-semibold text-white">Explore</p>
          <Link href="/properties">Properties</Link>
          <Link href="/seller/listings">Sell a property</Link>
        </div>
        <div className="flex flex-col gap-3">
          <p className="font-semibold text-white">Support</p>
          <Link href="/about">About us</Link>
          <Link href="/contact">Contact us</Link>
        </div>
        <p className="text-xs text-gray-400">
          © 2026 Homevia. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
