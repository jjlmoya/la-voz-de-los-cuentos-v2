import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectImageAssets } from './check-image-assets.mjs';

test('todas las imágenes son WebP y cumplen los límites de optimización', async () => {
  assert.deepEqual(await inspectImageAssets(), []);
});
