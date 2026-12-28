import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { jwtSettings } from '@homevia/auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PhotoStore } from './photos/photo-store';
import { PhotosController } from './photos/photos.controller';

import { PropertiesController } from './properties/properties.controller';
import { PropertiesService } from './properties/properties.service';
import { Property, PropertySchema } from './properties/property.schema';

import { SavedController } from './saved/saved.controller';
import {
  SavedProperty,
  SavedPropertySchema,
} from './saved/saved-property.schema';
import { SavedService } from './saved/saved.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URL'),
      }),
    }),
    MongooseModule.forFeature([
      { name: Property.name, schema: PropertySchema },
      { name: SavedProperty.name, schema: SavedPropertySchema },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtSettings,
    }),
  ],
  controllers: [
    AppController,
    PropertiesController,
    PhotosController,
    SavedController,
  ],
  providers: [AppService, PropertiesService, PhotoStore, SavedService],
})
export class AppModule {}
