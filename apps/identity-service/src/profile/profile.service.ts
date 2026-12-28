import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { cleanEmail, cleanPhone } from '../users/contact-details';
import {
  checkContactDetails,
  checkNewPassword,
  explainSaveError,
  isBlank,
} from '../users/user-rules';
import { User, UserRole } from '../users/user.entity';

export interface ProfileChanges {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  // Only needed to change the email or the password.
  currentPassword?: string;
  // Left empty to keep the old password.
  newPassword?: string;
  confirmPassword?: string;
}

const REQUIRED_FIELDS = ['firstName', 'lastName', 'email', 'phone'] as const;

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async getProfile(userId: string) {
    return showProfile(await this.findUser(userId));
  }

  async editProfile(userId: string, changes: ProfileChanges) {
    if (REQUIRED_FIELDS.some((field) => isBlank(changes?.[field]))) {
      throw new BadRequestException(
        'Name, email and phone number cannot be empty',
      );
    }

    const user = await this.findUser(userId);
    const email = cleanEmail(changes.email);
    const phone = cleanPhone(changes.phone);
    const newPassword = readPassword(changes.newPassword);
    const confirmPassword = readPassword(changes.confirmPassword);
    const wantsNewPassword = newPassword !== '' || confirmPassword !== '';

    checkContactDetails(email, phone);

    if (wantsNewPassword) {
      checkNewPassword(newPassword, confirmPassword);
    }

    // Whoever finds this account open must not be able to take it over.
    if (wantsNewPassword || email !== user.email) {
      await checkCurrentPassword(user, changes.currentPassword);
    }

    user.firstName = changes.firstName.trim();
    user.lastName = changes.lastName.trim();
    user.email = email;
    user.phone = phone;

    if (wantsNewPassword) {
      user.passwordHash = await hash(newPassword, 10);
    }

    try {
      return showProfile(await this.users.save(user));
    } catch (error) {
      throw explainSaveError(error);
    }
  }

  // A seller stays a buyer too. Asking again changes nothing.
  async becomeSeller(userId: string) {
    const user = await this.findUser(userId);

    if (!user.roles.includes(UserRole.SELLER)) {
      user.roles = [...user.roles, UserRole.SELLER];
      await this.users.save(user);
    }

    return showProfile(user);
  }

  private async findUser(userId: string) {
    const user = await this.users.findOneBy({ id: userId });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}

function readPassword(password: unknown) {
  return typeof password === 'string' ? password : '';
}

async function checkCurrentPassword(user: User, currentPassword: unknown) {
  const matches = await compare(
    readPassword(currentPassword),
    user.passwordHash,
  );

  if (!matches) {
    throw new BadRequestException(
      'Enter your current password to change your email or password',
    );
  }
}

// The password hash is never sent back.
function showProfile(user: User) {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    roles: user.roles,
  };
}
