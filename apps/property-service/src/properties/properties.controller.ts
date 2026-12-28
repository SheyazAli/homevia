import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@homevia/auth';
import type { LoggedInRequest } from '@homevia/auth';
import type { PropertyDetails } from './properties.service';
import { PropertiesService } from './properties.service';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  @UseGuards(AuthGuard)
  addProperty(
    @Body() details: PropertyDetails,
    @Req() request: LoggedInRequest,
  ) {
    return this.propertiesService.addProperty(details, request.userId);
  }

  @Get()
  listProperties(@Query('city') city?: string) {
    return this.propertiesService.listProperties(city);
  }

  @Get(':id')
  viewProperty(@Param('id') id: string) {
    return this.propertiesService.viewProperty(id);
  }
}
