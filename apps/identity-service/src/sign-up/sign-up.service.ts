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
    if (details.password !== details.confirmPassword){
         throw new Error('Passwords do not match')
    }
    if (details.password.length < 8) {
        throw new Error('Password must be at least 8 characters');
    }
    return {
      email: details.email,
      roles: ['buyer'],
    };
  }
}