import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { deleteAllProperties, flat, loginAs, startTestApp } from './test-app';

const png = Buffer.from('89504e470d0a1a0a00', 'hex');

describe('Photos, my listings and saved listings', () => {
  let app: INestApplication<App>;
  let seller: string;
  let buyer: string;

  beforeAll(async () => {
    app = await startTestApp();
    seller = await loginAs(app, 'seller-1');
    buyer = await loginAs(app, 'buyer-1');
  });

  beforeEach(async () => {
    await deleteAllProperties(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  function send(method: 'get' | 'put' | 'delete', path: string, token = '') {
    return request(app.getHttpServer())
      [method](path)
      .set('Authorization', `Bearer ${token}`);
  }

  async function add(title: string, token = seller) {
    const response = await request(app.getHttpServer())
      .post('/properties')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...flat, title })
      .expect(201);
    return response.body.id as string;
  }

  function addWithFile(file: Buffer, details = JSON.stringify(flat)) {
    return request(app.getHttpServer())
      .post('/properties')
      .set('Authorization', `Bearer ${seller}`)
      .field('details', details)
      .attach('photos', file, 'house.png');
  }

  it('saves a photo that anyone can open', async () => {
    const { body } = await addWithFile(png).expect(201);
    expect(body.photos).toHaveLength(1);

    const photo = await send('get', `/photos/${body.photos[0]}`).expect(200);

    expect(photo.headers['content-type']).toBe('image/png');
    expect(photo.body).toEqual(png);
  });

  it('rejects a file that is only named like a photo', async () => {
    const response = await addWithFile(Buffer.from('hello')).expect(400);

    expect(response.body.message).toBe('Photos must be JPG, PNG or WebP');
  });

  it('rejects details that are not JSON', async () => {
    await addWithFile(png, 'hello').expect(400);
  });

  it('shows sellers only their own listings, newest first', async () => {
    await add('First');
    await add('Second');
    await add("Someone else's", buyer);

    const response = await send('get', '/properties/mine', seller).expect(200);

    expect(response.body.map((p: { title: string }) => p.title)).toEqual([
      'Second',
      'First',
    ]);
  });

  it('saves and removes a property for one user', async () => {
    const first = await add('First');
    const second = await add('Second');

    await send('put', `/saved/${second}`, buyer).expect(204);
    await send('put', `/saved/${first}`, buyer).expect(204);
    await send('put', `/saved/${first}`, buyer).expect(204);

    const saved = await send('get', '/saved', buyer).expect(200);
    expect(saved.body.map((p: { id: string }) => p.id)).toEqual([
      first,
      second,
    ]);
    expect((await send('get', '/saved', seller)).body).toEqual([]);

    await send('delete', `/saved/${first}`, buyer).expect(204);
    expect((await send('get', '/saved', buyer)).body).toHaveLength(1);
  });

  it('cannot save a property that does not exist', async () => {
    await send('put', '/saved/6950a1b2c3d4e5f601234567', buyer).expect(404);
  });

  it.each(['/properties/mine', '/saved'])('needs a login for %s', (path) =>
    send('get', path).expect(401),
  );
});
