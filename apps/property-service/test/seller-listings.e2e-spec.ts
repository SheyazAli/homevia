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

const png = Buffer.from('89504e470d0a1a0a00', 'hex');

describe('Edit, remove and draft listings', () => {
  let app: INestApplication<App>;
  let seller: string;
  let other: string;

  beforeAll(async () => {
    app = await startTestApp();
    seller = await loginAs(app, 'seller-1');
    other = await loginAs(app, 'seller-2');
  });

  beforeEach(async () => {
    await deleteAllProperties(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  function send(
    method: 'get' | 'post' | 'put' | 'delete',
    path: string,
    token = seller,
  ) {
    return request(app.getHttpServer())
      [method](path)
      .set('Authorization', `Bearer ${token}`);
  }

  async function add(details: object = flat) {
    const response = await send('post', '/properties')
      .send(details)
      .expect(201);
    return response.body.id as string;
  }

  function saveWithPhotos(
    method: 'post' | 'put',
    path: string,
    details: object,
    count: number,
  ) {
    const form = send(method, path).field('details', JSON.stringify(details));
    for (let i = 0; i < count; i++) {
      void form.attach('photos', png, 'house.png');
    }
    return form;
  }

  it('edits a listing, and drops the deposit when it is now for sale', async () => {
    const id = await add({ ...flat, type: 'rent', deposit: 5000 });

    await send('put', `/properties/${id}`)
      .send({ ...flat, price: 7000000 })
      .expect(200);

    const { body } = await send('get', `/properties/${id}`).expect(200);
    expect(body).toMatchObject({ price: 7000000, type: 'sale' });
    expect(body).not.toHaveProperty('deposit');
  });

  it('checks the details again when editing', async () => {
    const id = await add();

    const response = await send('put', `/properties/${id}`)
      .send({ ...flat, price: 0 })
      .expect(400);

    expect(response.body.message).toBe(
      'Price must be a whole number more than 0',
    );
  });

  it('cannot turn a published listing into a draft', async () => {
    const id = await add();

    await send('put', `/properties/${id}`)
      .send({ ...flat, draft: true })
      .expect(200);

    await send('get', `/properties/${id}`).expect(200);
  });

  it('keeps, removes and adds photos', async () => {
    const added = await saveWithPhotos('post', '/properties', flat, 2);
    const [first, second] = added.body.photos;
    const path = `/properties/${added.body.id}`;

    const edited = await saveWithPhotos(
      'put',
      path,
      { ...flat, photos: [second, 'not-mine.png'] },
      1,
    ).expect(200);

    expect(edited.body.photos).toEqual([second, expect.any(String)]);
    await send('get', `/photos/${first}`).expect(404);
    await send('get', `/photos/${second}`).expect(200);

    const tooMany = await saveWithPhotos('put', path, flat, 4).expect(400);
    expect(tooMany.body.message).toBe('Add 5 photos or fewer');
  });

  it('removes a listing with its photos and hearts', async () => {
    const { body } = await saveWithPhotos('post', '/properties', flat, 1);
    await send('put', `/saved/${body.id}`, other).expect(204);

    await send('delete', `/properties/${body.id}`).expect(204);

    await send('get', `/properties/${body.id}`).expect(404);
    await send('get', `/photos/${body.photos[0]}`).expect(404);
    expect((await send('get', '/saved', other)).body).toEqual([]);
  });

  it("does not let anyone touch another seller's listing", async () => {
    const id = await add();

    await send('get', `/properties/mine/${id}`, other).expect(404);
    await send('put', `/properties/${id}`, other).send(flat).expect(404);
    await send('delete', `/properties/${id}`, other).expect(404);

    expect(await properties(app).countDocuments()).toBe(1);
  });

  it('shows a draft only to its owner, until it is published', async () => {
    const id = await add({ title: 'My flat', type: 'sale', draft: true });

    expect((await send('get', '/properties')).body).toEqual([]);
    await send('get', `/properties/${id}`).expect(404);
    await send('put', `/saved/${id}`, other).expect(404);
    expect((await send('get', '/properties/mine')).body).toHaveLength(1);
    await send('get', `/properties/mine/${id}`).expect(200);

    // Publishing needs all the details.
    await send('put', `/properties/${id}`)
      .send({ title: 'My flat', type: 'sale' })
      .expect(400);
    await send('put', `/properties/${id}`).send(flat).expect(200);

    expect((await send('get', '/properties')).body).toHaveLength(1);
  });

  it.each(['get', 'put', 'delete'] as const)('needs a login to %s', (method) =>
    request(app.getHttpServer())
      [method](method === 'get' ? '/properties/mine/1' : '/properties/1')
      .expect(401),
  );
});
