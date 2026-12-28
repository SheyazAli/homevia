import Image from 'next/image';

const SAMPLES = [
  '/images/house-1.webp',
  '/images/house-2.webp',
  '/images/house-3.webp',
];

// The cover photo. A property without photos gets a sample one, and its id
// decides which, so a property always shows the same photo.
export function PropertyPhoto({
  id,
  photo,
  sizes,
}: {
  id: string;
  photo?: string;
  sizes: string;
}) {
  const sample = SAMPLES[parseInt(id.slice(-2), 16) % SAMPLES.length];

  return (
    <>
      <Image
        src={photo ? `/photos/${photo}` : sample}
        alt=""
        fill
        sizes={sizes}
        className="object-cover"
      />
      {!photo && (
        <span className="absolute right-3 bottom-3 rounded-full bg-night/70 px-3 py-1 text-xs text-white">
          Sample photo
        </span>
      )}
    </>
  );
}
