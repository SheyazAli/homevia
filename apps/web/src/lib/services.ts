// The only place where the website talks to the two backend services.
// This runs on the Next.js server, never in the browser.

export type Answer<T> =
  { ok: true; data: T } | { ok: false; status: number; message: string };

interface Request {
  method?: 'PUT' | 'PATCH' | 'DELETE';
  token?: string;
  body?: object | FormData;
}

const NOT_AVAILABLE = 'Something went wrong. Please try again in a moment.';

async function call<T>(
  baseUrl: string | undefined,
  path: string,
  { method, token, body }: Request = {},
): Promise<Answer<T>> {
  // A form with photos sets its own Content-Type.
  const isForm = body instanceof FormData;

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: method ?? (body ? 'POST' : 'GET'),
      headers: {
        ...(body && !isForm && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: isForm ? body : body && JSON.stringify(body),
      cache: 'no-store',
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : undefined;

    if (response.ok) {
      return { ok: true, data };
    }

    // Messages for 500 errors are not written for users.
    const message = response.status < 500 ? data.message : NOT_AVAILABLE;
    return { ok: false, status: response.status, message };
  } catch (error) {
    console.error(`Could not reach ${baseUrl}${path}`, error);
    return { ok: false, status: 503, message: NOT_AVAILABLE };
  }
}

export function callIdentity<T>(path: string, request?: Request) {
  return call<T>(process.env.IDENTITY_URL, path, request);
}

export function callProperty<T>(path: string, request?: Request) {
  return call<T>(process.env.PROPERTY_URL, path, request);
}

export interface Property {
  id: string;
  title: string;
  city: string;
  price: number;
  type: 'sale' | 'rent';
  draft: boolean;
  photos: string[];
  deposit?: number;
  // Older listings do not have these.
  description?: string;
  bedrooms?: number;
  bathrooms?: number;
  furnishing?: 'furnished' | 'semi-furnished' | 'unfurnished';
  homeType?: 'apartment' | 'house' | 'villa' | 'studio';
  area?: number;
}

// What sellers see of their own properties. A draft can miss details.
export type Listing = Omit<Property, 'city' | 'price'> &
  Partial<Pick<Property, 'city' | 'price'>>;

export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  roles: string[];
}
