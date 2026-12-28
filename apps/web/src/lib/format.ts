const LAKH = 100_000;
const CRORE = 10_000_000;

// 28500000 becomes "₹2.85 Cr", the way prices are written in India.
export function formatPrice(price: number, type: 'sale' | 'rent') {
  const perMonth = type === 'rent' ? ' / mo' : '';

  if (price >= CRORE) {
    return `₹${shorten(price / CRORE)} Cr${perMonth}`;
  }

  if (price >= LAKH) {
    return `₹${shorten(price / LAKH)} L${perMonth}`;
  }

  return `₹${price.toLocaleString('en-IN')}${perMonth}`;
}

// At most two decimals, never rounded up: 99.999 stays 99.99.
function shorten(amount: number) {
  return (Math.floor(amount * 100 + 1e-6) / 100).toLocaleString('en-IN');
}

// "1 bed", "3 beds"
export function countOf(count: number, thing: string) {
  return `${count} ${thing}${count === 1 ? '' : 's'}`;
}

export function formatArea(area: number) {
  return `${area.toLocaleString('en-IN')} sq ft`;
}
