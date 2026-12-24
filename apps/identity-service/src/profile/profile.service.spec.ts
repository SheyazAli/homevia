import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  const findOneBy = jest.fn();
  let service: ProfileService;

  beforeEach(() => {
    findOneBy.mockReset();
    findOneBy.mockResolvedValue({
      id: 'user-1',
      firstName: 'Asha',
      lastName: 'Nair',
      email: 'asha@example.com',
      phone: '+919876543210',
      passwordHash: 'a-hash',
      roles: ['buyer'],
    });
    service = new ProfileService({ findOneBy } as unknown as Repository<User>);
  });

  it('gives the details of the logged-in user', async () => {
    const profile = await service.getProfile('user-1');

    expect(findOneBy).toHaveBeenCalledWith({ id: 'user-1' });
    expect(profile).toEqual({
      id: 'user-1',
      firstName: 'Asha',
      lastName: 'Nair',
      email: 'asha@example.com',
      phone: '+919876543210',
      roles: ['buyer'],
    });
  });

  it('never gives back the password hash', async () => {
    const profile = await service.getProfile('user-1');

    expect(profile).not.toHaveProperty('passwordHash');
  });

  it('rejects a user who no longer exists', async () => {
    findOneBy.mockResolvedValue(null);

    await expect(service.getProfile('user-1')).rejects.toThrow(
      'User not found',
    );
  });
});
