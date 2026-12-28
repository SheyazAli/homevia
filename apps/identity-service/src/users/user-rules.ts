import { BadRequestException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

// Rules that sign-up and edit profile share.

// Something before the @, then a domain with a dot in it, and no spaces.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A plus sign, then the country code and number: 8 to 15 digits in all.
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

export const EMAIL_TAKEN = 'Email is already registered';
export const PHONE_TAKEN = 'Phone number is already registered';

// PostgreSQL error code for a value that breaks a "unique" rule.
const UNIQUE_VIOLATION = '23505';

export function isBlank(value: unknown) {
  return typeof value !== 'string' || value.trim() === '';
}

export function checkContactDetails(email: string, phone: string) {
  if (!EMAIL_PATTERN.test(email)) {
    throw new BadRequestException('Email is not valid');
  }

  if (!PHONE_PATTERN.test(phone)) {
    throw new BadRequestException(
      'Phone number must include the country code, such as +91 98765 43210',
    );
  }
}

export function checkNewPassword(password: string, confirmPassword: string) {
  if (password !== confirmPassword) {
    throw new BadRequestException('Passwords do not match');
  }

  if (password.length < 8) {
    throw new BadRequestException('Password must be at least 8 characters');
  }
}

// Turns the database's "already exists" error into a clear message.
export function explainSaveError(error: unknown) {
  if (error instanceof QueryFailedError) {
    const { code, detail } = error.driverError as {
      code?: string;
      detail?: string;
    };

    if (code === UNIQUE_VIOLATION) {
      return new BadRequestException(
        detail?.includes('(email)') ? EMAIL_TAKEN : PHONE_TAKEN,
      );
    }
  }

  return error;
}
