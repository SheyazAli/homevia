import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { User } from '../src/users/user.entity';
import { asha, deleteAllUsers, startTestApp } from './test-app';

describe('Identity service API', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
  });

  beforeEach(async () => {
    await deleteAllUsers(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  function signUp(details: object) {
    return request(app.getHttpServer()).post('/sign-up').send(details);
  }

  function login(details: object) {
    return request(app.getHttpServer()).post('/login').send(details);
  }

  function countUsers() {
    return app.get(DataSource).getRepository(User).count();
  }

  describe('POST /sign-up', () => {
    it('creates a buyer and never sends back the password', async () => {
      const response = await signUp(asha).expect(201);

      expect(response.body).toEqual({
        id: expect.any(String),
        email: 'asha@example.com',
        roles: ['buyer'],
      });
      expect(await countUsers()).toBe(1);
    });

    it.each([
      ['an empty field', { firstName: '' }, 'Please fill in all the fields'],
      ['an invalid email', { email: 'asha' }, 'Email is not valid'],
      [
        'passwords that do not match',
        { confirmPassword: 'different-pass' },
        'Passwords do not match',
      ],
      [
        'a short password',
        { password: 'abc1234', confirmPassword: 'abc1234' },
        'Password must be at least 8 characters',
      ],
    ])('rejects %s', async (_name, change, message) => {
      const response = await signUp({ ...asha, ...change }).expect(400);

      expect(response.body.message).toBe(message);
      expect(await countUsers()).toBe(0);
    });

    it('rejects an email that is already registered', async () => {
      await signUp(asha).expect(201);

      const response = await signUp({
        ...asha,
        phone: '+911111111111',
      }).expect(400);

      expect(response.body.message).toBe('Email is already registered');
      expect(await countUsers()).toBe(1);
    });

    it('rejects a phone number that is already registered', async () => {
      await signUp(asha).expect(201);

      const response = await signUp({
        ...asha,
        email: 'someone@example.com',
      }).expect(400);

      expect(response.body.message).toBe('Phone number is already registered');
      expect(await countUsers()).toBe(1);
    });
  });

  describe('POST /login', () => {
    beforeEach(async () => {
      await signUp(asha).expect(201);
    });

    it('gives a token for the correct email and password', async () => {
      const response = await login({
        email: asha.email,
        password: asha.password,
      }).expect(200);

      expect(response.body.accessToken).toEqual(expect.any(String));
      expect(response.body).not.toHaveProperty('passwordHash');
    });

    it.each([
      ['a wrong password', { email: asha.email, password: 'wrong-pass' }],
      [
        'an email that is not registered',
        { email: 'nobody@example.com', password: asha.password },
      ],
      ['empty details', {}],
    ])('rejects %s', async (_name, details) => {
      const response = await login(details).expect(401);

      expect(response.body.message).toBe('Invalid email or password');
      expect(response.body).not.toHaveProperty('accessToken');
    });
  });

  describe('GET /profile', () => {
    it('rejects a request without a token', async () => {
      const response = await request(app.getHttpServer())
        .get('/profile')
        .expect(401);

      expect(response.body.message).toBe('Please log in');
    });

    it('rejects a made-up token', async () => {
      const response = await request(app.getHttpServer())
        .get('/profile')
        .set('Authorization', 'Bearer not-a-real-token')
        .expect(401);

      expect(response.body.message).toBe('Please log in');
    });
  });
});
