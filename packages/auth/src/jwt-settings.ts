import { ConfigService } from '@nestjs/config';

// Every service must use the same JWT_SECRET, or it cannot check the tokens.
export function jwtSettings(config: ConfigService) {
  const secret = config.getOrThrow<string>('JWT_SECRET');

  if (secret.length < 32) {
    throw new Error('JWT_SECRET must have at least 32 characters');
  }

  return { secret, signOptions: { expiresIn: '1h' as const } };
}
