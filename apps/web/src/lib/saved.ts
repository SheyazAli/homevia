import { callProperty } from './services';
import type { Property } from './services';
import { getToken } from './session';

// Which hearts are red. Without a login, none are.
export async function getSavedIds() {
  const token = await getToken();
  const answer = token
    ? await callProperty<Property[]>('/saved', { token })
    : undefined;

  return new Set(answer?.ok ? answer.data.map(({ id }) => id) : []);
}
