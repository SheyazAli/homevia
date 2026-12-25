import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { asha, deleteAllUsers, startTestApp } from './test-app';

describe('Sign up, log in, view profile', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
    await deleteAllUsers(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('takes a new user from sign-up to their own profile', async () => {
    const server = app.getHttpServer();

    // 1. Sign up
    const signUp = await request(server)
      .post('/sign-up')
      .send(asha)
      .expect(201);

    // 2. Log in with the same details
    const login = await request(server)
      .post('/login')
      .send({ email: asha.email, password: asha.password })
      .expect(200);

    // 3. Use the token to view the profile
    const profile = await request(server)
      .get('/profile')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);

    expect(profile.body).toEqual({
      id: signUp.body.id,
      firstName: 'Asha',
      lastName: 'Nair',
      email: 'asha@example.com',
      phone: '+919876543210',
      roles: ['buyer'],
    });
  });
});
