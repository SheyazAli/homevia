import { Model } from 'mongoose';
import { Property } from './property.schema';
import { PropertiesService, PropertyDetails } from './properties.service';

const flat = {
  title: '2 BHK flat near Lulu Mall',
  city: 'Kochi',
  price: 6500000,
  type: 'sale' as const,
};

describe('PropertiesService', () => {
  const create = jest.fn();
  const findById = jest.fn();
  const service = new PropertiesService({
    create,
    findById,
  } as unknown as Model<Property>);

  beforeEach(() => {
    create.mockReset();
    create.mockImplementation(async (property) => ({
      id: 'property-1',
      ...property,
    }));
    findById.mockReset();
  });

  describe('addProperty', () => {
    it('saves the property with its owner', async () => {
      const property = await service.addProperty(flat, 'user-1');

      expect(create).toHaveBeenCalledWith({ ...flat, ownerId: 'user-1' });
      expect(property).toEqual({ id: 'property-1', ...flat });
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

      expect(property).toEqual({ id: 'property-1', ...flat });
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
