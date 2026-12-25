import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { startTestApp } from './test-app';

describe('Login limit', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('blocks the sixth login attempt within a minute', async () => {
    const guess = () =>
      request(app.getHttpServer())
        .post('/login')
        .send({ email: 'nobody@example.com', password: 'wrong-pass' });

    for (let attempt = 1; attempt <= 5; attempt++) {
      await guess().expect(401);
    }

    const response = await guess().expect(429);
    expect(response.body.message).toBe(
      'Too many login attempts. Please try again in a minute',
    );
  });
});
