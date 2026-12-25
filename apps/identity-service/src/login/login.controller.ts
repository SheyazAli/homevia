import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { LoginDetails } from './login.service';
import { LoginService } from './login.service';

@Controller('login')
export class LoginController {
  constructor(private readonly loginService: LoginService) {}

  @Post()
  @UseGuards(ThrottlerGuard)
  @HttpCode(200)
  login(@Body() details: LoginDetails) {
    return this.loginService.login(details);
  }
}
