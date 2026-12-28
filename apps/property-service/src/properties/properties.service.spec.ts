import { Model } from 'mongoose';
import { Property } from './property.schema';
import { PhotoStore } from '../photos/photo-store';
import { PropertiesService, PropertyDetails } from './properties.service';

const flat = {
  title: '2 BHK flat near Lulu Mall',
  city: 'Kochi',
  price: 6500000,
  type: 'sale' as const,
  description: 'Bright flat on the third floor',
  bedrooms: 2,
  bathrooms: 2,
  furnishing: 'semi-furnished' as const,
  homeType: 'apartment' as const,
  area: 1100,
};

const photo = { buffer: Buffer.from('a photo') };

describe('PropertiesService', () => {
  const create = jest.fn();
  const findById = jest.fn();
  const savePhotos = jest.fn();
  const deletePhotos = jest.fn();
  const service = new PropertiesService(
    { create, findById } as unknown as Model<Property>,
    { save: savePhotos, delete: deletePhotos } as unknown as PhotoStore,
  );

  beforeEach(() => {
    create.mockReset();
    create.mockImplementation(async (property) => ({
      id: 'property-1',
      ...property,
    }));
    findById.mockReset();
    savePhotos.mockReset();
    savePhotos.mockResolvedValue([]);
    deletePhotos.mockReset();
  });

  describe('addProperty', () => {
    it('saves the property with its owner', async () => {
      const property = await service.addProperty(flat, 'user-1');

      expect(create).toHaveBeenCalledWith({
        ...flat,
        photos: [],
        draft: false,
        ownerId: 'user-1',
      });
      expect(property).toEqual({
        id: 'property-1',
        ...flat,
        photos: [],
        draft: false,
      });
    });

    it('rejects a property without title', async () => {
      await expect(
        service.addProperty({ ...flat, title: '' }, 'user-1'),
      ).rejects.toThrow('Title is required');

      expect(create).not.toHaveBeenCalled();
    });

    it('rejects a property without city', async () => {
      await expect(
        service.addProperty({ ...flat, city: '' }, 'user-1'),
      ).rejects.toThrow('City is required');

      expect(create).not.toHaveBeenCalled();
    });

    it('rejects a title or city that has only spaces', async () => {
      await expect(
        service.addProperty({ ...flat, title: '   ' }, 'user-1'),
      ).rejects.toThrow('Title is required');
      await expect(
        service.addProperty({ ...flat, city: '   ' }, 'user-1'),
      ).rejects.toThrow('City is required');
    });

    it.each([0, -1, 0.5, NaN, '6500000', undefined])(
      'rejects the price %p',
      async (price) => {
        await expect(
          service.addProperty({ ...flat, price } as PropertyDetails, 'user-1'),
        ).rejects.toThrow('Price must be a whole number more than 0');

        expect(create).not.toHaveBeenCalled();
      },
    );

    it.each(['lease', '', undefined])('rejects the type %p', async (type) => {
      await expect(
        service.addProperty({ ...flat, type } as PropertyDetails, 'user-1'),
      ).rejects.toThrow('Type must be sale or rent');

      expect(create).not.toHaveBeenCalled();
    });

    it('accepts a title of 100 letters but not 101', async () => {
      await service.addProperty({ ...flat, title: 'a'.repeat(100) }, 'user-1');
      expect(create).toHaveBeenCalledTimes(1);

      await expect(
        service.addProperty({ ...flat, title: 'a'.repeat(101) }, 'user-1'),
      ).rejects.toThrow('Title must be 100 letters or less');
      expect(create).toHaveBeenCalledTimes(1);
    });

    it('accepts a price of 1,000 crore but not more', async () => {
      await service.addProperty({ ...flat, price: 10_000_000_000 }, 'user-1');
      expect(create).toHaveBeenCalledTimes(1);

      await expect(
        service.addProperty({ ...flat, price: 10_000_000_001 }, 'user-1'),
      ).rejects.toThrow('Price must be 1,000 crore or less');
      expect(create).toHaveBeenCalledTimes(1);
    });

    it.each([
      [{ description: '  ' }, 'Description is required'],
      [
        { description: 'a'.repeat(2001) },
        'Description must be 2,000 letters or less',
      ],
      [{ homeType: 'castle' }, 'Choose apartment, house, villa or studio'],
      [{ homeType: undefined }, 'Choose apartment, house, villa or studio'],
      [{ area: 0 }, 'Area must be a whole number from 1 to 10,00,000 sq ft'],
      [
        { area: undefined },
        'Area must be a whole number from 1 to 10,00,000 sq ft',
      ],
      [{ bedrooms: 0 }, 'Choose 1 to 10 bedrooms'],
      [{ bedrooms: 11 }, 'Choose 1 to 10 bedrooms'],
      [{ bathrooms: 1.5 }, 'Choose 1 to 10 bathrooms'],
      [{ bathrooms: undefined }, 'Choose 1 to 10 bathrooms'],
      [
        { furnishing: 'luxury' },
        'Choose furnished, semi-furnished or unfurnished',
      ],
    ])('rejects %p', async (change, message) => {
      await expect(
        service.addProperty(
          { ...flat, ...change } as PropertyDetails,
          'user-1',
        ),
      ).rejects.toThrow(message);

      expect(savePhotos).not.toHaveBeenCalled();
      expect(create).not.toHaveBeenCalled();
    });

    it.each([undefined, -1, 0.5, '1000'])(
      'rejects the deposit %p for a rented home',
      async (deposit) => {
        await expect(
          service.addProperty(
            { ...flat, type: 'rent', deposit } as PropertyDetails,
            'user-1',
          ),
        ).rejects.toThrow(
          'Deposit must be a whole number from 0 to 1,000 crore',
        );
      },
    );

    it('saves the deposit for rent, and ignores it for sale', async () => {
      await service.addProperty(
        { ...flat, type: 'rent', deposit: 50000 },
        'user-1',
      );
      await service.addProperty({ ...flat, deposit: 50000 }, 'user-1');

      expect(create.mock.calls[0][0].deposit).toBe(50000);
      expect(create.mock.calls[1][0].deposit).toBeUndefined();
    });

    it('deletes the photos when the property cannot be saved', async () => {
      savePhotos.mockResolvedValue(['one.jpg']);
      create.mockRejectedValue({ code: 11000 });

      await expect(
        service.addProperty(flat, 'user-1', [photo]),
      ).rejects.toThrow('You have already added this property');

      expect(deletePhotos).toHaveBeenCalledWith(['one.jpg']);
    });

    it('saves a draft with only a title and sale or rent', async () => {
      const draft = { title: 'My flat', type: 'rent', draft: true };

      const property = await service.addProperty(
        draft as PropertyDetails,
        'user-1',
      );

      expect(property).toMatchObject({ title: 'My flat', draft: true });
    });

    it.each([
      [{ title: '' }, 'Title is required'],
      [{ price: -5 }, 'Price must be a whole number more than 0'],
      [{ bedrooms: 50 }, 'Choose 1 to 10 bedrooms'],
    ])('rejects a draft with %p', async (change, message) => {
      await expect(
        service.addProperty({ ...flat, ...change, draft: true }, 'user-1'),
      ).rejects.toThrow(message);
    });

    it('rejects a request with no details', async () => {
      await expect(
        service.addProperty(undefined as unknown as PropertyDetails, 'user-1'),
      ).rejects.toThrow('Title is required');
    });

    it('ignores an owner sent in the details', async () => {
      await service.addProperty(
        { ...flat, ownerId: 'someone-else' } as PropertyDetails,
        'user-1',
      );

      expect(create.mock.calls[0][0].ownerId).toBe('user-1');
    });
  });

  describe('viewProperty', () => {
    it('gives one property', async () => {
      findById.mockResolvedValue({ id: 'property-1', ...flat });

      const property = await service.viewProperty('6950a1b2c3d4e5f601234567');

      expect(property).toEqual({
        id: 'property-1',
        ...flat,
        photos: [],
        draft: false,
      });
    });

    it('hides a draft', async () => {
      findById.mockResolvedValue({ id: 'property-1', ...flat, draft: true });

      await expect(
        service.viewProperty('6950a1b2c3d4e5f601234567'),
      ).rejects.toThrow('Property not found');
    });

    it('rejects a property that does not exist', async () => {
      findById.mockResolvedValue(null);

      await expect(
        service.viewProperty('6950a1b2c3d4e5f601234567'),
      ).rejects.toThrow('Property not found');
    });

    it('rejects an id in the wrong format without searching', async () => {
      await expect(service.viewProperty('abc')).rejects.toThrow(
        'Property not found',
      );

      expect(findById).not.toHaveBeenCalled();
    });
  });
});
