'use client';

import { useActionState, useRef } from 'react';
import { FormError } from '@/components/form';
import { removeListing } from '@/lib/listing-actions';

// Asks first, because a removed listing cannot come back.
export function RemoveButton({ id, title }: { id: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(() => removeListing(id), {});

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`Remove ${title}`}
        className="rounded-xl border border-line px-7 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
      >
        Remove
      </button>
      <dialog
        ref={dialog}
        aria-label="Remove this listing?"
        className="m-auto w-full max-w-md rounded-3xl p-7 backdrop:bg-black/40"
      >
        <h2 className="text-xl font-semibold">Remove this listing?</h2>
        <p className="mt-2 mb-5 text-sm break-words text-muted">
          “{title}” and its photos will be deleted. This cannot be undone.
        </p>
        <FormError message={state.error} />
        <form action={action} className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-xl border border-line px-7 py-3 text-sm font-semibold hover:bg-page"
          >
            Keep it
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-red-600 px-7 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {pending ? 'Removing…' : 'Remove'}
          </button>
        </form>
      </dialog>
    </>
  );
}
