import { Controller, Get, Header, Param, StreamableFile } from '@nestjs/common';
import { PhotoStore } from './photo-store';

@Controller('photos')
export class PhotosController {
  constructor(private readonly photos: PhotoStore) {}

  // A photo never changes under the same name, so browsers may keep it.
  @Get(':name')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  @Header('X-Content-Type-Options', 'nosniff')
  async openPhoto(@Param('name') name: string) {
    const { content, type } = await this.photos.open(name);
    return new StreamableFile(content, { type });
  }
}
