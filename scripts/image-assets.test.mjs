import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectImageAssets, isYoutubeThumbnail } from './check-image-assets.mjs';

test('las imágenes cumplen las reglas de formato y optimización', async () => {
  assert.deepEqual(await inspectImageAssets(), []);
});

test('solo las candidatas de YouTube admiten JPEG', () => {
  const path = 'metadata/finalizador/cuentos/nora/miniaturas/youtube/candidatas/01.jpg';
  assert.ok(isYoutubeThumbnail(path));
  assert.ok(isYoutubeThumbnail(path.replaceAll('/', '\\')));
  assert.equal(isYoutubeThumbnail(path.replace('jpg','png')), false);
  assert.equal(isYoutubeThumbnail(path.replace('miniaturas/youtube/candidatas','ilustraciones')), false);
});
