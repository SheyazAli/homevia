import { INestApplication } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { App } from 'supertest/types';
import { Repository } from 'typeorm';
import { User } from '../src/users/user.entity';
import { asha, deleteAllUsers, startTestApp } from './test-app';

describe('Edge cases found in code review', () => {
  let app: INestApplication<App>;
  let users: Repository<User>;

  beforeAll(async () => {
    app = await startTestApp();
    users = app.get(getRepositoryToken(User));
  });

  beforeEach(async () => {
    await deleteAllUsers(app);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app?.close();
  });

  function post(path: string, details: object) {
    return request(app.getHttpServer()).post(path).send(details);
  }

  it('hides internal errors when the database fails during login', async () => {
    jest
      .spyOn(users, 'findOneBy')
      .mockRejectedValue(new Error('connect ECONNREFUSED'));

    const response = await post('/login', asha).expect(500);

    expect(response.text).not.toContain('ECONNREFUSED');
  });

  it('hides internal errors when the database fails during sign-up', async () => {
    jest
      .spyOn(users, 'existsBy')
      .mockRejectedValue(new Error('connect ECONNREFUSED'));

    const response = await post('/sign-up', asha).expect(500);

    expect(response.text).not.toContain('ECONNREFUSED');
  });

  it('treats an email with different capital letters as the same email', async () => {
    await post('/sign-up', { ...asha, email: ' Asha@Example.com ' }).expect(
      201,
    );

    await post('/login', { ...asha, email: 'ASHA@example.com' }).expect(200);

    const response = await post('/sign-up', {
      ...asha,
      phone: '+911111111111',
    }).expect(400);
    expect(response.body.message).toBe('Email is already registered');
  });

  it('treats a phone number with spaces as the same number', async () => {
    await post('/sign-up', { ...asha, phone: '+91 98765-43210' }).expect(201);

    const response = await post('/sign-up', {
      ...asha,
      email: 'someone@example.com',
    }).expect(400);
    expect(response.body.message).toBe('Phone number is already registered');
  });

  it.each([
    ['email', { phone: '+911111111111' }, 'Email is already registered'],
    [
      'phone number',
      { email: 'someone@example.com' },
      'Phone number is already registered',
    ],
  ])(
    'gives a clear message when two sign-ups with one %s arrive together',
    async (_name, change, message) => {
      // Both requests pass the "already registered" checks.
      jest.spyOn(users, 'existsBy').mockResolvedValue(false);

      const responses = await Promise.all([
        post('/sign-up', asha),
        post('/sign-up', { ...asha, ...change }),
      ]);

      const failed = responses.filter((response) => response.status !== 201);
      expect(failed).toHaveLength(1);
      expect(failed[0].status).toBe(400);
      expect(failed[0].body.message).toBe(message);
      expect(await users.count()).toBe(1);
    },
  );
});
