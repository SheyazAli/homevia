import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { cleanEmail, cleanPhone } from '../users/contact-details';
import {
  checkContactDetails,
  checkNewPassword,
  EMAIL_TAKEN,
  explainSaveError,
  isBlank,
  PHONE_TAKEN,
} from '../users/user-rules';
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

@Injectable()
export class SignUpService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async signUp(details: SignUpDetails) {
    const hasEmptyField = REQUIRED_FIELDS.some((field) =>
      isBlank(details?.[field]),
    );

    if (hasEmptyField) {
      throw new BadRequestException('Please fill in all the fields');
    }

    const email = cleanEmail(details.email);
    const phone = cleanPhone(details.phone);

    checkContactDetails(email, phone);
    checkNewPassword(details.password, details.confirmPassword);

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
      throw explainSaveError(error);
    }
  }
}
