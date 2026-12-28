'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { readForm } from './read-form';
import { callIdentity, callProperty } from './services';
import { deleteToken, getToken, saveToken } from './session';

export interface FormState {
  error?: string;
  // What the user typed, so the form is not emptied after a mistake.
  values?: Record<string, string>;
}

const PAGES_AFTER_LOGIN = ['/profile', '/profile/saved', '/seller/listings'];

export async function signUp(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const values = readForm(form, ['firstName', 'lastName', 'email', 'phone']);
  const passwords = readForm(form, ['password', 'confirmPassword']);

  const answer = await callIdentity('/sign-up', {
    body: { ...values, ...passwords },
  });

  if (!answer.ok) {
    return { error: answer.message, values };
  }

  redirect('/login?created=yes');
}

export async function login(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const { email, password } = readForm(form, ['email', 'password']);

  const answer = await callIdentity<{ accessToken: string }>('/login', {
    body: { email, password },
  });

  if (!answer.ok) {
    return { error: answer.message, values: { email } };
  }

  await saveToken(answer.data.accessToken);

  // Only these pages can be opened next, never another website.
  const { next } = readForm(form, ['next']);
  redirect(PAGES_AFTER_LOGIN.includes(next) ? next : '/properties');
}

export async function logOut() {
  await deleteToken();
  redirect('/login');
}

export async function editProfile(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  const values = readForm(form, ['firstName', 'lastName', 'email', 'phone']);
  const passwords = readForm(form, [
    'currentPassword',
    'newPassword',
    'confirmPassword',
  ]);

  const answer = await callIdentity('/profile', {
    method: 'PATCH',
    token: await getToken(),
    body: { ...values, ...passwords },
  });

  if (!answer.ok && answer.status === 401) {
    redirect('/login?next=/profile');
  }

  if (!answer.ok) {
    return { error: answer.message, values };
  }

  // The side menu shows the name too, so refresh everything.
  revalidatePath('/', 'layout');
  redirect('/profile?saved=yes');
}

export async function setSaved(propertyId: string, saved: boolean) {
  const answer = await callProperty(
    `/saved/${encodeURIComponent(propertyId)}`,
    { method: saved ? 'PUT' : 'DELETE', token: await getToken() },
  );

  if (!answer.ok && answer.status === 401) {
    redirect('/login');
  }

  revalidatePath('/', 'layout');
}
