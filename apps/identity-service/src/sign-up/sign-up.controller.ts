import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import type { SignUpDetails } from './sign-up.service';
import { SignUpService } from './sign-up.service';

@Controller('sign-up')
export class SignUpController {
  constructor(private readonly signUpService: SignUpService) {}

  @Post()
  async signUp(@Body() details: SignUpDetails) {
    try {
      return await this.signUpService.signUp(details);
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }
}
