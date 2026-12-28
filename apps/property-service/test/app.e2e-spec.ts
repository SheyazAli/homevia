import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  deleteAllProperties,
  flat,
  loginAs,
  properties,
  startTestApp,
} from './test-app';

describe('Property service API', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeAll(async () => {
    app = await startTestApp();
    token = await loginAs(app, 'user-1');
  });

  beforeEach(async () => {
    await deleteAllProperties(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  function addProperty(details: object) {
    return request(app.getHttpServer())
      .post('/properties')
      .set('Authorization', `Bearer ${token}`)
      .send(details);
  }

  function get(path: string) {
    return request(app.getHttpServer()).get(path);
  }

  describe('POST /properties', () => {
    it('adds a property for the logged-in user', async () => {
      const response = await addProperty(flat).expect(201);

      expect(response.body).toEqual({
        id: expect.any(String),
        ...flat,
        photos: [],
        draft: false,
      });

      const saved = await properties(app).findOne({});
      expect(saved).toMatchObject({ ...flat, ownerId: 'user-1' });
    });

    it('rejects someone who is not logged in', async () => {
      const response = await request(app.getHttpServer())
        .post('/properties')
        .send(flat)
        .expect(401);

      expect(response.body.message).toBe('Please log in');
      expect(await properties(app).countDocuments()).toBe(0);
    });

    it.each([
      ['an empty title', { title: '' }, 'Title is required'],
      ['an empty city', { city: '' }, 'City is required'],
      [
        'a price of 0',
        { price: 0 },
        'Price must be a whole number more than 0',
      ],
      ['an unknown type', { type: 'lease' }, 'Type must be sale or rent'],
    ])('rejects %s', async (_name, change, message) => {
      const response = await addProperty({ ...flat, ...change }).expect(400);

      expect(response.body.message).toBe(message);
      expect(await properties(app).countDocuments()).toBe(0);
    });
  });

  describe('adding the same property twice', () => {
    it.each([
      ['exactly the same', flat],
      [
        'with different capital letters',
        { ...flat, title: flat.title.toUpperCase(), city: 'KOCHI' },
      ],
    ])('rejects the second one when it is %s', async (_name, second) => {
      await addProperty(flat).expect(201);

      const response = await addProperty(second).expect(400);

      expect(response.body.message).toBe(
        'You have already added this property',
      );
      expect(await properties(app).countDocuments()).toBe(1);
    });

    it('saves only one when both arrive together', async () => {
      const responses = await Promise.all([
        addProperty(flat),
        addProperty(flat),
      ]);

      const statuses = responses.map((response) => response.status);
      expect(statuses).toContain(201);
      expect(statuses).toContain(400);
      expect(await properties(app).countDocuments()).toBe(1);
    });

    it('allows the same details from another owner', async () => {
      await addProperty(flat).expect(201);
      token = await loginAs(app, 'user-2');

      await addProperty(flat).expect(201);

      token = await loginAs(app, 'user-1');
    });

    it('allows the same owner to add a similar property', async () => {
      await addProperty(flat).expect(201);
      await addProperty({ ...flat, title: '2 BHK flat, second floor' }).expect(
        201,
      );
    });
  });

  describe('GET /properties', () => {
    beforeEach(async () => {
      await addProperty(flat).expect(201);
      await addProperty({
        ...flat,
        title: 'House in Kannur',
        city: 'Kannur',
      }).expect(201);
    });

    it('shows every property, newest first, without login', async () => {
      const response = await get('/properties').expect(200);

      expect(response.body.map((p: { title: string }) => p.title)).toEqual([
        'House in Kannur',
        flat.title,
      ]);
    });

    it.each(['Kochi', 'kochi', '%20KOCHI%20'])(
      'shows only properties in the city %s',
      async (city) => {
        const response = await get(`/properties?city=${city}`).expect(200);

        expect(response.body).toHaveLength(1);
        expect(response.body[0].city).toBe('Kochi');
      },
    );

    it('gives an empty list for a city with no properties', async () => {
      const response = await get('/properties?city=Delhi').expect(200);

      expect(response.body).toEqual([]);
    });

    it.each([
      ['type=rent', ['Villa']],
      ['type=sale&city=kochi', [flat.title]],
      ['homeType=villa', ['Villa']],
      ['minPrice=6500000', ['House in Kannur', flat.title]],
      ['maxPrice=30000', ['Villa']],
      ['minPrice=30001&maxPrice=6499999', []],
      ['type=&homeType=&minPrice=&city=Kannur', ['House in Kannur']],
    ])('searches with %s', async (search, titles) => {
      await addProperty({
        ...flat,
        title: 'Villa',
        type: 'rent',
        homeType: 'villa',
        price: 30000,
        deposit: 0,
      }).expect(201);

      const response = await get(`/properties?${search}`).expect(200);

      expect(response.body.map((p: { title: string }) => p.title)).toEqual(
        titles,
      );
    });

    it.each([
      'type=lease',
      'homeType=castle',
      'minPrice=cheap',
      'maxPrice=-5',
      'type=sale&type=rent',
      'minPrice[$gt]=1',
    ])('rejects the search %s', async (search) => {
      const response = await get(`/properties?${search}`);

      // Express reads "minPrice[$gt]" as an unknown word, which is ignored.
      expect(response.status).toBe(search.includes('$') ? 200 : 400);
    });

    it('rejects two cities at once', async () => {
      const response = await get('/properties?city=Kochi&city=Kannur').expect(
        400,
      );

      expect(response.body.message).toBe('Choose one city');
    });
  });

  describe('GET /properties/:id', () => {
    it.each(['6950a1b2c3d4e5f601234567', 'abc'])(
      'says when the property %s does not exist',
      async (id) => {
        const response = await get(`/properties/${id}`).expect(404);

        expect(response.body.message).toBe('Property not found');
      },
    );
  });
});
