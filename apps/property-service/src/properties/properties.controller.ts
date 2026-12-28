import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@homevia/auth';
import type { LoggedInRequest } from '@homevia/auth';
import type { UploadedPhoto } from '../photos/photo-store';
import { SavedService } from '../saved/saved.service';
import type { PropertyDetails, PropertySearch } from './properties.service';
import { PropertiesService } from './properties.service';

// A hard stop for huge uploads. PhotoStore has the real, friendlier limits.
const UPLOAD_LIMITS = { files: 10, fileSize: 10 * 1024 * 1024 };

type PropertyBody = PropertyDetails | { details: string };

@Controller('properties')
export class PropertiesController {
  constructor(
    private readonly propertiesService: PropertiesService,
    private readonly savedService: SavedService,
  ) {}

  // With photos, the details come as JSON text in a field named "details".
  // Without photos, the whole body can simply be JSON.
  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(FilesInterceptor('photos', 10, { limits: UPLOAD_LIMITS }))
  addProperty(
    @Body() body: PropertyBody,
    @UploadedFiles() photos: UploadedPhoto[] | undefined,
    @Req() request: LoggedInRequest,
  ) {
    return this.propertiesService.addProperty(
      readDetails(body),
      request.userId,
      photos ?? [],
    );
  }

  @Get()
  listProperties(@Query() search: PropertySearch) {
    return this.propertiesService.listProperties(search);
  }

  // Must stay above ":id", or "mine" would be read as an id.
  @Get('mine')
  @UseGuards(AuthGuard)
  listMine(@Req() request: LoggedInRequest) {
    return this.propertiesService.listMine(request.userId);
  }

  @Get('mine/:id')
  @UseGuards(AuthGuard)
  viewMine(@Param('id') id: string, @Req() request: LoggedInRequest) {
    return this.propertiesService.viewMine(id, request.userId);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  @UseInterceptors(FilesInterceptor('photos', 10, { limits: UPLOAD_LIMITS }))
  editProperty(
    @Param('id') id: string,
    @Body() body: PropertyBody,
    @UploadedFiles() photos: UploadedPhoto[] | undefined,
    @Req() request: LoggedInRequest,
  ) {
    return this.propertiesService.editProperty(
      id,
      readDetails(body),
      request.userId,
      photos ?? [],
    );
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async removeProperty(
    @Param('id') id: string,
    @Req() request: LoggedInRequest,
  ) {
    await this.propertiesService.removeProperty(id, request.userId);
    await this.savedService.forget(id);
  }

  @Get(':id')
  viewProperty(@Param('id') id: string) {
    return this.propertiesService.viewProperty(id);
  }
}

function readDetails(body: PropertyBody): PropertyDetails {
  if (!body || !('details' in body)) {
    return body;
  }

  try {
    return JSON.parse(body.details);
  } catch {
    throw new BadRequestException('The property details could not be read');
  }
}
