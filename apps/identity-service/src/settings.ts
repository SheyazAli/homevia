import { ConfigService } from '@nestjs/config';

export function databaseSettings(config: ConfigService) {
  return {
    type: 'postgres' as const,
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<string>('DB_PORT')),
    username: config.getOrThrow<string>('DB_USERNAME'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
    database: config.getOrThrow<string>('DB_NAME'),
    autoLoadEntities: true,
    // Changing tables automatically can delete real data, so never in production.
    synchronize: config.get<string>('NODE_ENV') !== 'production',
  };
}

export function jwtSettings(config: ConfigService) {
  const secret = config.getOrThrow<string>('JWT_SECRET');

  if (secret.length < 32) {
    throw new Error('JWT_SECRET must have at least 32 characters');
  }

  return { secret, signOptions: { expiresIn: '1h' as const } };
}
