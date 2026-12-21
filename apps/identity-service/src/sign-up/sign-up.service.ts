export interface SignUpDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export class SignUpService {
  async signUp(details: SignUpDetails) {
    return {
      email: details.email,
      roles: ['buyer'],
    };
  }
}