import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { compare } from 'bcryptjs';
import { User } from '../users/user.entity';

export interface LoginDetails {
  email: string;
  password: string;
}

@Injectable()
export class LoginService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(details: LoginDetails) {
    if (
      typeof details?.email !== 'string' ||
      typeof details.password !== 'string'
    ) {
      throw new Error('Invalid email or password');
    }

    const user = await this.users.findOneBy({ email: details.email });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const passwordMatches = await compare(details.password, user.passwordHash);

    if (!passwordMatches) {
      throw new Error('Invalid email or password');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      roles: user.roles,
    });

    return {
      accessToken,
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  }
}
