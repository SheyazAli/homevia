import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@homevia/auth';
import type { LoggedInRequest } from '@homevia/auth';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @UseGuards(AuthGuard)
  getProfile(@Req() request: LoggedInRequest) {
    return this.profileService.getProfile(request.userId);
  }
}
