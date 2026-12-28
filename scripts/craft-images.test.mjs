import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {craftImageManifest} from '../apps/web/src/lib/craft-image-manifest.mjs';
import {projectImageSrcset} from '../apps/web/src/lib/craft-projects.mjs';

const sharp = createRequire(new URL('../apps/web/package.json', import.meta.url))('sharp');
const root = new URL('../apps/web/public/taller-corcho/projects/', import.meta.url);

test('workshop photographs have matching WebP variants within their budgets', async () => {
  for (const [name, entry] of Object.entries(craftImageManifest)) {
    for (const [directory, width, budget] of [['', entry.width, 120_000], ['160/', entry.w160, 6_000], ['480/', entry.w480, 32_000]]) {
      const bytes = await readFile(new URL(directory + name + '.webp', root));
      const meta = await sharp(bytes).metadata();
      assert.equal(meta.format, 'webp', name);
      assert.equal(meta.width, width, name);
      assert.ok(bytes.length <= budget, name + ' exceeds ' + budget + ' bytes');
      if (!directory) assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.hash, name);
    }
    assert.match(projectImageSrcset(name), /160w.*480w/);
  }
});
