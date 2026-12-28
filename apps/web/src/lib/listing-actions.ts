'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { FormState } from './actions';
import { readForm, toNumber } from './read-form';
import { callIdentity, callProperty } from './services';
import type { Listing } from './services';
import { getToken } from './session';

const TEXTS = ['title', 'city', 'description', 'type', 'homeType'];
const NUMBERS = ['price', 'deposit', 'area', 'bedrooms', 'bathrooms'];

// Adds a new listing, or saves an old one when there is an id.
export async function saveListing(
  id: string | undefined,
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const token = await getToken();
  const texts = readForm(form, [...TEXTS, 'furnishing']);
  const numbers = Object.entries(readForm(form, NUMBERS)).map(
    ([name, text]) => [name, toNumber(text)],
  );
  const draft = form.get('draft') === 'yes';

  const body = new FormData();
  body.set(
    'details',
    JSON.stringify({
      ...texts,
      ...Object.fromEntries(numbers),
      draft,
      photos: form.getAll('keptPhotos'),
    }),
  );
  for (const photo of form.getAll('photos')) {
    // Browsers send one empty file when no photo was chosen.
    if (photo instanceof File && photo.size > 0) {
      body.append('photos', photo);
    }
  }

  const answer = await callProperty<Listing>(
    id ? `/properties/${encodeURIComponent(id)}` : '/properties',
    { method: id ? 'PUT' : undefined, token, body },
  );

  if (!answer.ok && answer.status === 401) {
    redirect('/login?next=/seller/listings');
  }

  if (!answer.ok) {
    return { error: answer.message };
  }

  if (!answer.data.draft) {
    // The listing is already saved, so a problem here must not stop the
    // seller. The next publish tries again.
    await callIdentity('/profile/seller', { method: 'PUT', token });
  }

  revalidatePath('/', 'layout');
  redirect(`/seller/listings?done=${answer.data.draft ? 'draft' : 'live'}`);
}

export async function removeListing(id: string): Promise<FormState> {
  const answer = await callProperty(`/properties/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token: await getToken(),
  });

  if (!answer.ok && answer.status === 401) {
    redirect('/login?next=/seller/listings');
  }

  // 404 means it is already gone, which is what the seller wanted.
  if (!answer.ok && answer.status !== 404) {
    return { error: answer.message };
  }

  revalidatePath('/', 'layout');
  redirect('/seller/listings?done=removed');
}
