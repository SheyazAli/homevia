import { SignUpService } from './sign-up.service';

describe('SignUpService', () => {
  it('creates a new user as a buyer', async () => {
    const service = new SignUpService();

    const user = await service.signUp({
      firstName: 'Asha',
      lastName: 'Nair',
      email: 'asha@example.com',
      phone: '+919876543210',
      password: 'secret-pass-1',
      confirmPassword: 'secret-pass-1',
    });

    expect(user.email).toBe('asha@example.com');
    expect(user.roles).toEqual(['buyer']);
  });
    it('rejects passwords that do not match', async () => {
    const service = new SignUpService();

    await expect(
      service.signUp({
        firstName: 'Asha',
        lastName: 'Nair',
        email: 'asha@example.com',
        phone: '+919876543210',
        password: 'secret-pass-1',
        confirmPassword: 'different-pass',
      }),
    ).rejects.toThrow('Passwords do not match');
  });
});


