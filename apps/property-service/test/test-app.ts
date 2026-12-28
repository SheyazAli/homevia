import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Connection, Model } from 'mongoose';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { SavedProperty } from '../src/saved/saved-property.schema';
import { Property } from '../src/properties/property.schema';

export const flat = {
  title: '2 BHK flat near Lulu Mall',
  city: 'Kochi',
  price: 6500000,
  type: 'sale',
  description: 'Bright flat on the third floor',
  bedrooms: 2,
  bathrooms: 2,
  furnishing: 'semi-furnished',
  homeType: 'apartment',
  area: 1100,
};

export async function startTestApp(): Promise<INestApplication<App>> {
  const testingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = testingModule.createNestApplication<INestApplication<App>>();
  await app.init();
  // Wait until MongoDB has built the rule against duplicates.
  await app.get<Model<Property>>(getModelToken(Property.name)).init();
  await app.get<Model<SavedProperty>>(getModelToken(SavedProperty.name)).init();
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
  await app
    .get<Connection>(getConnectionToken())
    .collection('savedproperties')
    .deleteMany({});
}

// Makes the same kind of token that identity-service gives after login.
export function loginAs(app: INestApplication<App>, userId: string) {
  return app.get(JwtService).signAsync({ sub: userId, roles: ['buyer'] });
}
