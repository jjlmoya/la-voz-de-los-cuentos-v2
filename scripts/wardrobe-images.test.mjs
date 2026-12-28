import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {wardrobeImageManifest} from '../apps/web/src/lib/wardrobe-image-manifest.mjs';
import {wardrobeImage} from '../apps/web/src/lib/wardrobe-images.mjs';

const sharp = createRequire(new URL('../apps/web/package.json', import.meta.url))('sharp');
const root = new URL('../apps/web/public/', import.meta.url);

test('wardrobe previews use bounded WebP variants of the matching original', async () => {
  for (const [path, entry] of Object.entries(wardrobeImageManifest)) {
    const original = await readFile(new URL(path.slice(1), root));
    assert.equal(createHash('sha256').update(original).digest('hex'), entry.hash, path);
    for (const size of [160,320]) {
      const file = 'armario/thumbs/' + size + '/' + path.split('/').at(-1);
      const bytes = await readFile(new URL(file, root));
      const meta = await sharp(bytes).metadata();
      assert.equal(meta.format, 'webp', file);
      assert.equal(meta.width, entry[size], file);
      assert.ok(meta.width <= size, file);
      assert.ok(bytes.length <= (size === 160 ? 20_000 : 60_000), file);
    }
    const image = wardrobeImage(path, 120);
    assert.match(image.src, /\/thumbs\/160\//);
    assert.equal(image.sizes, '120px');
  }
  assert.deepEqual(wardrobeImage('/armario/unknown.webp'), {src:'/armario/unknown.webp'});
});
