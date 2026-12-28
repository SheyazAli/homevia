import { cookies } from 'next/headers';

const COOKIE = 'homevia_token';
const ONE_HOUR = 60 * 60; // the token itself also lasts 1 hour

export async function getToken() {
  return (await cookies()).get(COOKIE)?.value;
}

export async function saveToken(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, // scripts in the browser cannot read it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: ONE_HOUR,
    path: '/',
  });
}

export async function deleteToken() {
  (await cookies()).delete(COOKIE);
}
