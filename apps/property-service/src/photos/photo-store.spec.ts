import { ConfigService } from '@nestjs/config';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PhotoStore } from './photo-store';

const png = Buffer.from('89504e470d0a1a0a00', 'hex');

describe('PhotoStore', () => {
  const folder = mkdtempSync(join(tmpdir(), 'homevia-photo-store-'));
  const store = new PhotoStore(new ConfigService({ UPLOAD_DIR: folder }));

  afterAll(() => {
    rmSync(folder, { recursive: true });
  });

  it('saves, opens and deletes a photo', async () => {
    const [name] = await store.save([{ buffer: png }]);

    expect(await store.open(name)).toEqual({ content: png, type: 'image/png' });

    await store.delete([name]);
    expect(existsSync(join(folder, name))).toBe(false);
    await expect(store.open(name)).rejects.toThrow('Photo not found');
  });

  it.each([
    [
      'a file that is not a photo',
      [{ buffer: png }, { buffer: Buffer.from('<script>') }],
      'Photos must be JPG, PNG or WebP',
    ],
    [
      'a photo over 5 MB',
      [{ buffer: Buffer.concat([png, Buffer.alloc(5 * 1024 * 1024)]) }],
      'Each photo must be 5 MB or less',
    ],
    [
      'more than 5 photos',
      Array.from({ length: 6 }, () => ({ buffer: png })),
      'Add 5 photos or fewer',
    ],
  ])('rejects %s and keeps nothing', async (_name, photos, message) => {
    await expect(store.save(photos)).rejects.toThrow(message);

    expect(readdirSync(folder)).toEqual([]);
  });

  it.each(['../../.env', '..\\.env', 'notes.txt', ''])(
    'does not open the other file %p',
    async (name) => {
      await expect(store.open(name)).rejects.toThrow('Photo not found');
    },
  );
});
