import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';

export interface UploadedPhoto {
  buffer: Buffer;
}

export const MOST_PHOTOS = 5;
const LARGEST_PHOTO = 5 * 1024 * 1024; // 5 MB

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

// Only names that this store made itself, so nobody can ask for other files.
const NAME_PATTERN = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

// Keeps property photos in a folder on this computer.
@Injectable()
export class PhotoStore {
  private readonly folder: string;

  constructor(config: ConfigService) {
    this.folder = resolve(config.get<string>('UPLOAD_DIR') || 'uploads');
  }

  // Gives back the names of the saved photos.
  async save(photos: UploadedPhoto[]) {
    if (photos.length > MOST_PHOTOS) {
      throw new BadRequestException('Add 5 photos or fewer');
    }

    const files = photos.map(({ buffer }) => {
      if (buffer.length > LARGEST_PHOTO) {
        throw new BadRequestException('Each photo must be 5 MB or less');
      }

      return { name: `${randomUUID()}${findType(buffer)}`, buffer };
    });
    const names = files.map(({ name }) => name);

    try {
      await mkdir(this.folder, { recursive: true });
      for (const { name, buffer } of files) {
        await writeFile(join(this.folder, name), buffer);
      }
    } catch (error) {
      await this.delete(names);
      throw error;
    }

    return names;
  }

  async delete(names: string[]) {
    await Promise.all(
      names.map((name) => rm(join(this.folder, name), { force: true })),
    );
  }

  async open(name: string) {
    if (!NAME_PATTERN.test(name)) {
      throw new NotFoundException('Photo not found');
    }

    try {
      return {
        content: await readFile(join(this.folder, name)),
        type: CONTENT_TYPES[extname(name)],
      };
    } catch {
      throw new NotFoundException('Photo not found');
    }
  }
}

// Looks at the first bytes of the file, because its name can lie.
function findType(file: Buffer) {
  if (file.subarray(0, 3).toString('hex') === 'ffd8ff') {
    return '.jpg';
  }

  if (file.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') {
    return '.png';
  }

  if (
    file.subarray(0, 4).toString('latin1') === 'RIFF' &&
    file.subarray(8, 12).toString('latin1') === 'WEBP'
  ) {
    return '.webp';
  }

  throw new BadRequestException('Photos must be JPG, PNG or WebP');
}
