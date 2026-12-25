import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { User } from '../src/users/user.entity';

export const asha = {
  firstName: 'Asha',
  lastName: 'Nair',
  email: 'asha@example.com',
  phone: '+919876543210',
  password: 'secret-pass-1',
  confirmPassword: 'secret-pass-1',
};

export async function startTestApp(): Promise<INestApplication<App>> {
  const testingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = testingModule.createNestApplication<INestApplication<App>>();
  await app.init();
  return app;
}

export async function deleteAllUsers(app: INestApplication<App>) {
  const database = app.get(DataSource);
  const name = String(database.options.database);

  if (!name.endsWith('_test')) {
    throw new Error(`Refusing to delete users from "${name}"`);
  }

  await database.getRepository(User).clear();
}
