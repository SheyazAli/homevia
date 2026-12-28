import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection } from 'mongoose';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

export const flat = {
  title: '2 BHK flat near Lulu Mall',
  city: 'Kochi',
  price: 6500000,
  type: 'sale',
};

export async function startTestApp(): Promise<INestApplication<App>> {
  const testingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = testingModule.createNestApplication<INestApplication<App>>();
  await app.init();
  return app;
}

export function properties(app: INestApplication<App>) {
  return app.get<Connection>(getConnectionToken()).collection('properties');
}

export async function deleteAllProperties(app: INestApplication<App>) {
  const { name } = app.get<Connection>(getConnectionToken());

  if (!name.endsWith('_test')) {
    throw new Error(`Refusing to delete properties from "${name}"`);
  }

  await properties(app).deleteMany({});
}

// Makes the same kind of token that identity-service gives after login.
export function loginAs(app: INestApplication<App>, userId: string) {
  return app.get(JwtService).signAsync({ sub: userId, roles: ['buyer'] });
}
