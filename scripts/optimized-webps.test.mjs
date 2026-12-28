import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';

const sharp = createRequire(new URL('../apps/web/package.json', import.meta.url))('sharp');
const manifest = JSON.parse(readFileSync(new URL('./optimized-webp-manifest.json', import.meta.url), 'utf8'));

test('optimized originals retain their recorded WebP size and hash', async () => {
  for (const [file, entry] of Object.entries(manifest)) {
    const bytes = await readFile(new URL('../apps/web/public/' + file, import.meta.url));
    assert.equal((await sharp(bytes).metadata()).format, 'webp', file);
    assert.equal(bytes.length, entry.after, file);
    assert.ok(entry.after < entry.before, file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.hash, file);
  }
});
