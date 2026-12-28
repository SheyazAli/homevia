'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ClipIcon } from '@/components/icons';

const MOST_PHOTOS = 5;
const LARGEST_PHOTO = 5 * 1024 * 1024; // 5 MB

function findProblem(files: File[], keptCount: number) {
  if (files.length + keptCount > MOST_PHOTOS) {
    return 'A listing can have 5 photos at most.';
  }

  if (files.some((file) => file.size > LARGEST_PHOTO)) {
    return 'Each photo must be 5 MB or less.';
  }
}

// "saved" are the photos that the listing already has.
export function PhotoPicker({ saved }: { saved: string[] }) {
  const [kept, setKept] = useState(saved);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [problem, setProblem] = useState<string>();
  const input = useRef<HTMLInputElement>(null);

  // Lets the browser forget the old previews.
  useEffect(
    () => () => previews.forEach((preview) => URL.revokeObjectURL(preview)),
    [previews],
  );

  // The form sends what is in the input, so it must match the photos shown.
  function show(photos: File[]) {
    const list = new DataTransfer();
    photos.forEach((photo) => list.items.add(photo));
    if (input.current) {
      input.current.files = list.files;
    }

    setFiles(photos);
    setPreviews(photos.map((photo) => URL.createObjectURL(photo)));
  }

  // New photos join the ones chosen before.
  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const all = [...files, ...(event.target.files ?? [])];
    const found = findProblem(all, kept.length);

    setProblem(found);
    show(found ? files : all);
  }

  function removeNew(index: number) {
    setProblem(undefined);
    show(files.filter((_, position) => position !== index));
  }

  function removeSaved(photo: string) {
    setProblem(undefined);
    setKept(kept.filter((name) => name !== photo));
  }

  return (
    <div>
      <label className="flex cursor-pointer items-center gap-4 rounded-xl bg-page p-4 has-focus-visible:ring-2 has-focus-visible:ring-brand">
        <span className="text-brand">
          <ClipIcon />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold">
            Upload property photos
          </span>
          <span className="text-xs text-muted">
            JPG, PNG or WebP · Up to 5 photos, 5 MB each
          </span>
        </span>
        <span className="text-sm font-semibold text-brand">Browse photos</span>
        <input
          ref={input}
          name="photos"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={choose}
          className="sr-only"
        />
      </label>
      {problem && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {problem}
        </p>
      )}
      {kept.length + previews.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {kept.map((photo, index) => (
            <Preview
              key={photo}
              src={`/photos/${photo}`}
              alt={`Saved photo ${index + 1}`}
              onRemove={() => removeSaved(photo)}
            >
              <input type="hidden" name="keptPhotos" value={photo} />
            </Preview>
          ))}
          {previews.map((preview, index) => (
            <Preview
              key={preview}
              src={preview}
              alt={`New photo ${index + 1}`}
              onRemove={() => removeNew(index)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function Preview({
  src,
  alt,
  onRemove,
  children,
}: {
  src: string;
  alt: string;
  onRemove: () => void;
  children?: React.ReactNode;
}) {
  return (
    <li className="relative aspect-square overflow-hidden rounded-xl">
      <Image src={src} alt={alt} fill unoptimized className="object-cover" />
      {children}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${alt.toLowerCase()}`}
        className="absolute top-1 right-1 size-7 rounded-full bg-white font-semibold text-red-600 shadow-sm"
      >
        ×
      </button>
    </li>
  );
}
