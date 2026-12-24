import {
  Body,
  Controller,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import type { LoginDetails } from './login.service';
import { LoginService } from './login.service';

@Controller('login')
export class LoginController {
  constructor(private readonly loginService: LoginService) {}

  @Post()
  @HttpCode(200)
  async login(@Body() details: LoginDetails) {
    try {
      return await this.loginService.login(details);
    } catch (error) {
      throw new UnauthorizedException((error as Error).message);
    }
  }
}
