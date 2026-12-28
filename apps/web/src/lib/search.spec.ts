import { getPrices, getPropertiesPath, readSearch } from './search';

const nothing = { city: '', type: '', homeType: '', price: '' };

describe('search', () => {
  it('reads the search from the address', () => {
    expect(
      readSearch({ city: ' Kochi ', type: ['rent', 'sale'], other: 'x' }),
    ).toEqual({ ...nothing, city: 'Kochi', type: 'rent' });
  });

  it.each([
    [nothing, '/properties'],
    [{ ...nothing, city: 'New Delhi' }, '/properties?city=New+Delhi'],
    [{ ...nothing, price: '-15000' }, '/properties?maxPrice=15000'],
    [{ ...nothing, price: '60000-' }, '/properties?minPrice=60000'],
    [
      { city: '', type: 'sale', homeType: 'villa', price: '5-10' },
      '/properties?type=sale&homeType=villa&minPrice=5&maxPrice=10',
    ],
  ])('turns %p into %s', (search, path) => {
    expect(getPropertiesPath(search)).toBe(path);
  });

  it('has different prices for rent', () => {
    expect(getPrices('rent')).not.toEqual(getPrices('sale'));
  });
});
