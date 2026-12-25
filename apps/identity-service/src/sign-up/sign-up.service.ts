import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { QueryFailedError, Repository } from 'typeorm';
import { cleanEmail, cleanPhone } from '../users/contact-details';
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

// A plus sign, then the country code and number: 8 to 15 digits in all.
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

const EMAIL_TAKEN = 'Email is already registered';
const PHONE_TAKEN = 'Phone number is already registered';

// PostgreSQL error code for a value that breaks a "unique" rule.
const UNIQUE_VIOLATION = '23505';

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
      throw new BadRequestException('Please fill in all the fields');
    }

    const email = cleanEmail(details.email);
    const phone = cleanPhone(details.phone);

    if (!EMAIL_PATTERN.test(email)) {
      throw new BadRequestException('Email is not valid');
    }

    if (!PHONE_PATTERN.test(phone)) {
      throw new BadRequestException(
        'Phone number must include the country code, such as +91 98765 43210',
      );
    }

    if (details.password !== details.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    if (details.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    const emailTaken = await this.users.existsBy({ email });
    if (emailTaken) {
      throw new BadRequestException(EMAIL_TAKEN);
    }

    const phoneTaken = await this.users.existsBy({ phone });
    if (phoneTaken) {
      throw new BadRequestException(PHONE_TAKEN);
    }

    const passwordHash = await hash(details.password, 10);

    const user = await this.saveUser({
      firstName: details.firstName,
      lastName: details.lastName,
      email,
      phone,
      passwordHash,
      roles: [UserRole.BUYER],
    });

    return {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  }

  private async saveUser(user: Partial<User>) {
    try {
      return await this.users.save(user);
    } catch (error) {
      // Two sign-ups at the same moment can both pass the checks above.
      if (error instanceof QueryFailedError) {
        const { code, detail } = error.driverError as {
          code?: string;
          detail?: string;
        };

        if (code === UNIQUE_VIOLATION) {
          throw new BadRequestException(
            detail?.includes('(email)') ? EMAIL_TAKEN : PHONE_TAKEN,
          );
        }
      }

      throw error;
    }
  }
}
