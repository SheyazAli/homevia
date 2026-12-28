import { formatPrice } from './format';

describe('formatPrice', () => {
  it.each([
    [28_500_000, 'sale', '₹2.85 Cr'],
    [10_000_000, 'sale', '₹1 Cr'],
    [9_999_999, 'sale', '₹99.99 L'],
    [9_500_000, 'sale', '₹95 L'],
    [115_000, 'rent', '₹1.15 L / mo'],
    [25_000, 'rent', '₹25,000 / mo'],
    [10_000_000_000, 'sale', '₹1,000 Cr'],
  ] as const)('shows %d for %s as %s', (price, type, expected) => {
    expect(formatPrice(price, type)).toBe(expected);
  });
});
