export const HOME_TYPES = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'villa', label: 'Villa' },
  { value: 'studio', label: 'Studio' },
];

// "lowest-highest" in rupees. An empty side has no limit.
const SALE_PRICES = [
  { value: '-5000000', label: 'Up to ₹50 L' },
  { value: '5000000-10000000', label: '₹50 L – ₹1 Cr' },
  { value: '10000000-30000000', label: '₹1 Cr – ₹3 Cr' },
  { value: '30000000-', label: 'Above ₹3 Cr' },
];

const RENT_PRICES = [
  { value: '-15000', label: 'Up to ₹15,000 / mo' },
  { value: '15000-30000', label: '₹15,000 – ₹30,000 / mo' },
  { value: '30000-60000', label: '₹30,000 – ₹60,000 / mo' },
  { value: '60000-', label: 'Above ₹60,000 / mo' },
];

export function getPrices(type: string) {
  return type === 'rent' ? RENT_PRICES : SALE_PRICES;
}

export interface Search {
  city: string;
  type: string;
  homeType: string;
  price: string;
}

type PageSearch = Record<string, string | string[] | undefined>;

export function readSearch(params: PageSearch): Search {
  const read = (name: string) => {
    const value = params[name];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
  };

  return {
    city: read('city'),
    type: read('type'),
    homeType: read('homeType'),
    price: read('price'),
  };
}

// The address that property-service understands.
export function getPropertiesPath({ city, type, homeType, price }: Search) {
  const [minPrice = '', maxPrice = ''] = price.split('-');
  const chosen = Object.entries({ city, type, homeType, minPrice, maxPrice });
  const query = new URLSearchParams(chosen.filter(([, value]) => value));

  return query.size > 0 ? `/properties?${query}` : '/properties';
}
