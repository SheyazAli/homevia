import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { jwtSettings } from '@homevia/auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PropertiesController } from './properties/properties.controller';
import { PropertiesService } from './properties/properties.service';
import { Property, PropertySchema } from './properties/property.schema';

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
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtSettings,
    }),
  ],
  controllers: [AppController, PropertiesController],
  providers: [AppService, PropertiesService],
})
export class AppModule {}
