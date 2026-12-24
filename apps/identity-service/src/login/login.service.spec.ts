import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { LoginService } from './login.service';

describe('LoginService', () => {
  const findOneBy = jest.fn();
  let service: LoginService;

  beforeEach(async () => {
    findOneBy.mockReset();
    findOneBy.mockResolvedValue({
      id: 'user-1',
      email: 'asha@example.com',
      passwordHash: await hash('secret-pass-1', 10),
      roles: ['buyer'],
    });

    service = new LoginService({ findOneBy } as unknown as Repository<User>);
  });

    it('allows a user to log in with the correct email and password', async () => {
    const user = await service.login({
      email: 'asha@example.com',
      password: 'secret-pass-1',
    });

    expect(user.email).toBe('asha@example.com');
  });

    it('rejects a wrong password', async () => {
    await expect(
      service.login({
        email: 'asha@example.com',
        password: 'wrongPass',
      }),
    ).rejects.toThrow('Invalid email or password');
  });

  it('rejects a wrong email', async () => {
    findOneBy.mockResolvedValue(null);

    await expect(
        service.login({
        email: 'wrong@example.com',
        password: 'secret-pass-1',
        })
    ).rejects.toThrow('Invalid email or password');
  })
  
});