import Image from 'next/image';

export function Logo({ white = false }: { white?: boolean }) {
  return (
    <Image
      src={white ? '/images/logo-white.webp' : '/images/logo.webp'}
      alt="Homevia"
      width={620}
      height={white ? 114 : 124}
      className="h-6 w-auto"
      priority
    />
  );
}
