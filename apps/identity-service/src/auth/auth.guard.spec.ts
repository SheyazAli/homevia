import { ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  const jwt = new JwtService({ secret: 'test-secret' });
  const guard = new AuthGuard(jwt);

  function contextFor(request: object) {
    return {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;
  }

  it('lets in a user with a valid token', async () => {
    const token = await jwt.signAsync({ sub: 'user-1', roles: ['buyer'] });
    const request = {
      headers: { authorization: `Bearer ${token}` },
      userId: undefined,
    };

    expect(await guard.canActivate(contextFor(request))).toBe(true);
    expect(request.userId).toBe('user-1');
  });

  it('rejects a request without a token', async () => {
    await expect(
      guard.canActivate(contextFor({ headers: {} })),
    ).rejects.toThrow('Please log in');
  });

  it('rejects a token signed with a different secret', async () => {
    const fake = await jwt.signAsync({ sub: 'user-1' }, { secret: 'other' });

    await expect(
      guard.canActivate(
        contextFor({ headers: { authorization: `Bearer ${fake}` } }),
      ),
    ).rejects.toThrow('Please log in');
  });

  it('rejects an expired token', async () => {
    const old = await jwt.signAsync({ sub: 'user-1' }, { expiresIn: '-1s' });

    await expect(
      guard.canActivate(
        contextFor({ headers: { authorization: `Bearer ${old}` } }),
      ),
    ).rejects.toThrow('Please log in');
  });
});
