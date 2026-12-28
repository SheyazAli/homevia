import { INestApplication } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { App } from 'supertest/types';
import { asha, deleteAllUsers, startTestApp } from './test-app';

const { password, confirmPassword: _, ...profile } = asha;

describe('PATCH /profile', () => {
  let app: INestApplication<App>;
  let token: string;

  beforeAll(async () => {
    app = await startTestApp();
    // The login limit has its own test, and would block this many logins.
    jest.spyOn(ThrottlerGuard.prototype, 'canActivate').mockResolvedValue(true);
  });

  beforeEach(async () => {
    await deleteAllUsers(app);
    await post('/sign-up', asha).expect(201);
    token = (await post('/login', asha).expect(200)).body.accessToken;
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await app?.close();
  });

  function post(path: string, details: object) {
    return request(app.getHttpServer()).post(path).send(details);
  }

  function edit(changes: object) {
    return request(app.getHttpServer())
      .patch('/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...profile, ...changes });
  }

  it('changes the name and phone without a password', async () => {
    const response = await edit({
      firstName: ' Asha Maria ',
      phone: '+91 91111 11111',
    }).expect(200);

    expect(response.body).toMatchObject({
      firstName: 'Asha Maria',
      phone: '+919111111111',
    });
    expect(response.body).not.toHaveProperty('passwordHash');
    await post('/login', asha).expect(200);
  });

  it('changes the email and password with the current password', async () => {
    await edit({
      email: 'New@example.com',
      currentPassword: password,
      newPassword: 'another-pass-2',
      confirmPassword: 'another-pass-2',
    }).expect(200);

    await post('/login', asha).expect(401);
    await post('/login', {
      email: 'new@example.com',
      password: 'another-pass-2',
    }).expect(200);
  });

  it.each([
    ['a new email without the password', { email: 'new@example.com' }],
    [
      'a new password with a wrong current password',
      {
        currentPassword: 'wrong-pass',
        newPassword: 'another-pass-2',
        confirmPassword: 'another-pass-2',
      },
    ],
  ])('rejects %s', async (_name, changes) => {
    const response = await edit(changes).expect(400);

    expect(response.body.message).toBe(
      'Enter your current password to change your email or password',
    );
    await post('/login', asha).expect(200);
  });

  it.each([
    [{ firstName: ' ' }, 'Name, email and phone number cannot be empty'],
    [{ email: 'asha' }, 'Email is not valid'],
    [{ newPassword: 'another-pass-2' }, 'Passwords do not match'],
    [
      { newPassword: 'short', confirmPassword: 'short' },
      'Password must be at least 8 characters',
    ],
  ])('rejects %p', async (changes, message) => {
    const response = await edit(changes).expect(400);

    expect(response.body.message).toBe(message);
  });

  it("rejects another user's phone number", async () => {
    await post('/sign-up', {
      ...asha,
      email: 'other@example.com',
      phone: '+911111111111',
    }).expect(201);

    const response = await edit({ phone: '+911111111111' }).expect(400);

    expect(response.body.message).toBe('Phone number is already registered');
  });

  it('makes a buyer a seller too, only once', async () => {
    const becomeSeller = () =>
      request(app.getHttpServer())
        .put('/profile/seller')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

    await becomeSeller();
    const response = await becomeSeller();

    expect(response.body.roles).toEqual(['buyer', 'seller']);
    await request(app.getHttpServer()).put('/profile/seller').expect(401);
  });

  it('needs a login', async () => {
    await request(app.getHttpServer()).patch('/profile').send({}).expect(401);
  });
});
