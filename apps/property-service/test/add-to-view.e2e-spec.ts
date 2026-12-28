import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { deleteAllProperties, flat, loginAs, startTestApp } from './test-app';

describe('Add a property, find it, open it', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
    await deleteAllProperties(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('takes a property from the seller to a buyer', async () => {
    const server = app.getHttpServer();
    const token = await loginAs(app, 'seller-1');

    // 1. The seller adds a property
    const added = await request(server)
      .post('/properties')
      .set('Authorization', `Bearer ${token}`)
      .send(flat)
      .expect(201);

    // 2. A buyer finds it by city
    const list = await request(server)
      .get('/properties?city=Kochi')
      .expect(200);
    expect(list.body).toEqual([added.body]);

    // 3. The buyer opens it
    const opened = await request(server)
      .get(`/properties/${list.body[0].id}`)
      .expect(200);
    expect(opened.body).toEqual({
      id: added.body.id,
      ...flat,
      photos: [],
      draft: false,
    });
  });
});
