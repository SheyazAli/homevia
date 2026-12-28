import {
  Body,
  Controller,
  Get,
  Patch,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@homevia/auth';
import type { LoggedInRequest } from '@homevia/auth';
import type { ProfileChanges } from './profile.service';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @UseGuards(AuthGuard)
  getProfile(@Req() request: LoggedInRequest) {
    return this.profileService.getProfile(request.userId);
  }

  @Patch()
  @UseGuards(AuthGuard)
  editProfile(
    @Body() changes: ProfileChanges,
    @Req() request: LoggedInRequest,
  ) {
    return this.profileService.editProfile(request.userId, changes);
  }

  @Put('seller')
  @UseGuards(AuthGuard)
  becomeSeller(@Req() request: LoggedInRequest) {
    return this.profileService.becomeSeller(request.userId);
  }
}
