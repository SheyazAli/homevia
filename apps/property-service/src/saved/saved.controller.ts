import {
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@homevia/auth';
import type { LoggedInRequest } from '@homevia/auth';
import { SavedService } from './saved.service';

@Controller('saved')
@UseGuards(AuthGuard)
export class SavedController {
  constructor(private readonly savedService: SavedService) {}

  @Get()
  list(@Req() request: LoggedInRequest) {
    return this.savedService.list(request.userId);
  }

  @Put(':propertyId')
  @HttpCode(204)
  save(
    @Param('propertyId') propertyId: string,
    @Req() request: LoggedInRequest,
  ) {
    return this.savedService.save(propertyId, request.userId);
  }

  @Delete(':propertyId')
  @HttpCode(204)
  remove(
    @Param('propertyId') propertyId: string,
    @Req() request: LoggedInRequest,
  ) {
    return this.savedService.remove(propertyId, request.userId);
  }
}
