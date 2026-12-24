import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { User, UserRole } from '../users/user.entity';

export interface SignUpDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const REQUIRED_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'password',
  'confirmPassword',
] as const;

// Something before the @, then a domain with a dot in it, and no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Injectable()
export class SignUpService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async signUp(details: SignUpDetails) {
    const hasEmptyField = REQUIRED_FIELDS.some((field) => {
      const value: unknown = details?.[field];
      return typeof value !== 'string' || value.trim() === '';
    });

    if (hasEmptyField) {
      throw new Error('Please fill in all the fields');
    }

    if (!EMAIL_PATTERN.test(details.email)) {
      throw new Error('Email is not valid');
    }

    if (details.password !== details.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    if (details.password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }

    const emailTaken = await this.users.existsBy({ email: details.email });
    if (emailTaken) {
      throw new Error('Email is already registered');
    }

    const phoneTaken = await this.users.existsBy({ phone: details.phone });
    if (phoneTaken) {
      throw new Error('Phone number is already registered');
    }

    const passwordHash = await hash(details.password, 10);

    const user = await this.users.save({
      firstName: details.firstName,
      lastName: details.lastName,
      email: details.email,
      phone: details.phone,
      passwordHash,
      roles: [UserRole.BUYER],
    });

    return {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  }
}
