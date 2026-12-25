import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { databaseSettings, jwtSettings } from './settings';
import { User } from './users/user.entity';

import { SignUpController } from './sign-up/sign-up.controller';
import { SignUpService } from './sign-up/sign-up.service';

import { LoginController } from './login/login.controller';
import { LoginService } from './login/login.service';

import { ProfileController } from './profile/profile.controller';
import { ProfileService } from './profile/profile.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: databaseSettings,
    }),
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: jwtSettings,
    }),
    // Used by the login controller: 5 attempts a minute from one address.
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 5 }],
      errorMessage: 'Too many login attempts. Please try again in a minute',
    }),
  ],
  controllers: [
    AppController,
    SignUpController,
    LoginController,
    ProfileController,
  ],
  providers: [AppService, SignUpService, LoginService, ProfileService],
})
export class AppModule {}
