import { compare } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { SignUpService } from './sign-up.service';

const asha = {
  firstName: 'Asha',
  lastName: 'Nair',
  email: 'asha@example.com',
  phone: '+919876543210',
  password: 'secret-pass-1',
  confirmPassword: 'secret-pass-1',
};

describe('SignUpService', () => {
  const save = jest.fn();
  const existsBy = jest.fn();
  let service: SignUpService;

  beforeEach(() => {
    save.mockReset();
    save.mockImplementation(async (user) => ({ id: 'user-1', ...user }));
    existsBy.mockReset();
    existsBy.mockResolvedValue(false);
    service = new SignUpService({
      save,
      existsBy,
    } as unknown as Repository<User>);
  });

  it('creates a new user as a buyer', async () => {
    const user = await service.signUp(asha);

    expect(user.email).toBe('asha@example.com');
    expect(user.roles).toEqual(['buyer']);
  });

  it('saves a hash instead of the real password', async () => {
    await service.signUp(asha);

    const savedUser = save.mock.calls[0][0];
    expect(savedUser.passwordHash).not.toBe('secret-pass-1');
    expect(await compare('secret-pass-1', savedUser.passwordHash)).toBe(true);
  });

  it('rejects passwords that do not match', async () => {
    await expect(
      service.signUp({ ...asha, confirmPassword: 'different-pass' }),
    ).rejects.toThrow('Passwords do not match');

    expect(save).not.toHaveBeenCalled();
  });

  it('rejects a password shorter than 8 characters', async () => {
    await expect(
      service.signUp({
        ...asha,
        password: 'abc1234',
        confirmPassword: 'abc1234',
      }),
    ).rejects.toThrow('Password must be at least 8 characters');

    expect(save).not.toHaveBeenCalled();
  });

  it('rejects an email that is already registered', async () => {
    existsBy.mockResolvedValue(true);

    await expect(service.signUp(asha)).rejects.toThrow(
      'Email is already registered',
    );

    expect(save).not.toHaveBeenCalled();
  });

  it('rejects a phone number that is already registered', async () => {
    existsBy.mockImplementation(async (search) => 'phone' in search);

    await expect(service.signUp(asha)).rejects.toThrow(
      'Phone number is already registered',
    );

    expect(save).not.toHaveBeenCalled();
  });

  it.each([
    'firstName',
    'lastName',
    'email',
    'phone',
    'password',
    'confirmPassword',
  ])('rejects an empty or missing %s', async (field) => {
    await expect(service.signUp({ ...asha, [field]: '   ' })).rejects.toThrow(
      'Please fill in all the fields',
    );
    await expect(
      service.signUp({ ...asha, [field]: undefined }),
    ).rejects.toThrow('Please fill in all the fields');

    expect(save).not.toHaveBeenCalled();
  });

  it.each(['asha', 'asha@example', '@example.com', 'asha nair@example.com'])(
    'rejects the invalid email %s',
    async (email) => {
      await expect(service.signUp({ ...asha, email })).rejects.toThrow(
        'Email is not valid',
      );

      expect(save).not.toHaveBeenCalled();
    },
  );
});
