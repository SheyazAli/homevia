import { ConfigService } from '@nestjs/config';
import { databaseSettings, jwtSettings } from './settings';

const database = {
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_USERNAME: 'postgres',
  DB_PASSWORD: 'a-password',
  DB_NAME: 'homevia_identity',
};

describe('settings', () => {
  it.each(['', 'too-short'])('refuses the weak JWT_SECRET "%s"', (secret) => {
    const config = new ConfigService({ JWT_SECRET: secret });

    expect(() => jwtSettings(config)).toThrow(
      'JWT_SECRET must have at least 32 characters',
    );
  });

  it('accepts a long JWT_SECRET', () => {
    const secret = 'a'.repeat(32);
    const config = new ConfigService({ JWT_SECRET: secret });

    expect(jwtSettings(config).secret).toBe(secret);
  });

  it('never changes the tables automatically in production', () => {
    const config = new ConfigService({ ...database, NODE_ENV: 'production' });

    expect(databaseSettings(config).synchronize).toBe(false);
  });

  it('updates the tables automatically during development', () => {
    const config = new ConfigService({ ...database, NODE_ENV: 'development' });

    expect(databaseSettings(config).synchronize).toBe(true);
  });
});
