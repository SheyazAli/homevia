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
    return {
      email: details.email,
      roles: ['buyer'],
    };
  }
}