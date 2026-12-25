import { Body, Controller, Post } from '@nestjs/common';
import type { SignUpDetails } from './sign-up.service';
import { SignUpService } from './sign-up.service';

@Controller('sign-up')
export class SignUpController {
  constructor(private readonly signUpService: SignUpService) {}

  @Post()
  signUp(@Body() details: SignUpDetails) {
    return this.signUpService.signUp(details);
  }
}
