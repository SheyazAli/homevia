'use client';

import { useOptimistic, useTransition } from 'react';
import { setSaved } from '@/lib/actions';
import { HeartIcon } from './icons';

export function SaveButton({
  propertyId,
  title,
  saved,
}: {
  propertyId: string;
  title: string;
  saved: boolean;
}) {
  const [pending, startTransition] = useTransition();
  // The heart changes at once, before the service has answered.
  const [shown, setShown] = useOptimistic(saved);

  function toggle() {
    startTransition(async () => {
      setShown(!saved);
      await setSaved(propertyId, !saved);
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={shown}
      aria-label={`Save ${title}`}
      className={`rounded-full bg-white p-2.5 shadow-sm ${shown ? 'text-red-500' : 'text-ink'}`}
    >
      <HeartIcon filled={shown} />
    </button>
  );
}
