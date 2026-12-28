import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/footer';
import { HomeSearch } from '@/components/home-search';
import { Navbar } from '@/components/navbar';

const CITIES = [
  { name: 'Bengaluru', about: 'India’s Silicon Valley' },
  { name: 'Mumbai', about: 'The City of Dreams' },
  { name: 'Delhi', about: 'The capital, timelessly grand' },
  { name: 'Hyderabad', about: 'The City of Pearls' },
  { name: 'Chennai', about: 'Coastal living, rich in culture' },
  { name: 'Kolkata', about: 'The City of Joy' },
];

export default function HomePage() {
  return (
    <>
      <main className="bg-white">
        <Hero />
        <Cities />
        <SellBanner />
        <Closing />
      </main>
      <Footer />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(#a39587_5%,#a395871a_74%)]">
      <Navbar overPhoto />
      <h1>
        <Image
          src="/images/home-word.webp"
          alt="Homevia"
          width={1728}
          height={335}
          sizes="90vw"
          preload
          className="mx-auto w-[90%]"
        />
      </h1>
      {/* The house is pulled up, so that it hides the lower part of the word. */}
      <div className="relative -mt-[14%]">
        <Image
          src="/images/home-house.webp"
          alt="A modern house with a pool at sunset"
          width={1920}
          height={1011}
          sizes="100vw"
          preload
          className="w-full"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-black" />
      </div>
      <div className="relative bg-black px-5 pb-8 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-transparent lg:px-12 lg:pb-[4.5%]">
        <HomeSearch />
      </div>
    </section>
  );
}

function Cities() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16">
      <h2 className="text-3xl font-semibold">
        Find Your Home in India&apos;s Top Cities
      </h2>
      <p className="mt-2 text-muted">
        Explore the neighborhoods and architecture that make each destination
        unique.
      </p>
      <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CITIES.map(({ name, about }) => (
          <li key={name}>
            <Link
              href={`/properties?city=${name}`}
              className="group relative block aspect-[424/245] overflow-hidden rounded-2xl text-white"
            >
              <Image
                src={`/images/city-${name.toLowerCase()}.webp`}
                alt=""
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent to-60%" />
              <span className="absolute inset-x-5 bottom-4">
                <span className="block text-2xl font-semibold">{name}</span>
                <span className="text-sm">{about}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SellBanner() {
  return (
    <section className="bg-page">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-16">
        <div>
          <h2 className="text-3xl font-semibold">
            Want to Sell Your Property?
          </h2>
          <p className="mt-2 text-muted">
            Reach the right buyers and list your property with Homevia.
          </p>
        </div>
        <Link
          href="/seller/listings"
          className="rounded-full bg-brand px-10 py-4 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Sell Property
        </Link>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="relative flex min-h-[480px] items-center justify-center px-5 py-20 text-center text-white lg:aspect-[1920/672]">
      <Image
        src="/images/home-banner.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-[#222]/40" />
      <div className="relative max-w-2xl">
        <h2 className="text-3xl font-medium sm:text-[44px] sm:leading-tight">
          Find Your Perfect Home Designed for Modern Living
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-6">
          Explore thoughtfully designed homes that combine comfort, style, and
          functionality—helping you find a space that truly fits your lifestyle.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-medium text-ink hover:bg-page"
        >
          Get a Quote
        </Link>
      </div>
    </section>
  );
}
