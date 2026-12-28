import { redirect } from 'next/navigation';
import { cache } from 'react';
import { callIdentity } from './services';
import type { Profile } from './services';
import { getToken } from './session';

// "cache" lets the side menu and the page share one request.
export const getProfile = cache(async (page: string) => {
  const answer = await callIdentity<Profile>('/profile', {
    token: await getToken(),
  });

  if (!answer.ok && (answer.status === 401 || answer.status === 404)) {
    redirect(`/login?next=${page}`);
  }

  return answer;
});
