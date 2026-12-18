import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(process.cwd() + '/apps/web/package.json');
const sharp = require('sharp');
const directory = 'apps/web/public/armario';
const pieces = ['sombrero-carlota', 'capa-carlota', 'pala-corteza'];

test('Carlota wardrobe layers share a canvas and have transparent backgrounds', async () => {
  for (const piece of pieces) {
    const layers = await Promise.all(['-bordado.webp', '-bordado-detras.webp'].map(async suffix => {
      const image = sharp(`${directory}/${piece}${suffix}`).ensureAlpha();
      const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
      let visible = 0, transparent = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 55) visible++;
        if (data[i] === 0) transparent++;
      }
      assert.ok(visible > 0 && transparent > 0, piece);
      return [info.width, info.height];
    }));
    assert.deepEqual(layers[0], layers[1], piece);
    const thumbnail = await sharp(`${directory}/${piece}-miniatura.webp`).metadata();
    assert.equal(thumbnail.width, 320);
    assert.equal(thumbnail.height, 320);
  }
});

test('the hat back contains only the outer brim and both layers share the centered placement', async () => {
  const { data, info } = await sharp(`${directory}/sombrero-carlota-bordado-detras.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < info.height; y++) {
    for (let x = Math.ceil(info.width * .23); x < info.width * .77; x++) {
      assert.equal(data[(y * info.width + x) * 4 + 3], 0);
    }
  }
  const component = await readFile('apps/web/src/components/Cork.astro', 'utf8');
  assert.match(component, /'sombrero-carlota','sombrero-carlota',\[104,-108,416,202\],\[104,-108,416,202\]/);
  assert.ok(component.indexOf('data-layer="back"') < component.indexOf('data-body'));
  assert.ok(component.indexOf('data-body') < component.indexOf('data-layer="front"'));
});

test('Carlota dress covers the cork underwear and has a wide neckline', async () => {
  const body = await sharp(`${directory}/corcho.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const dress = await sharp(`${directory}/capa-carlota-bordado.webp`).resize(368, 258, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let uncovered = 0;
  for (let y = 275; y < 500; y++) for (let x = 160; x <= 464; x++) {
    const i = (y * body.info.width + x - 62) * 4;
    const [r, g, b, a] = body.data.subarray(i, i + 4);
    if (a <= 220 || r <= 170 || g <= 135 || b <= 90 || r - b >= 110) continue;
    const dx = x - 128, dy = y - 269;
    const alpha = dx >= 0 && dx < 368 && dy >= 0 && dy < 258 ? dress.data[(dy * 368 + dx) * 4 + 3] : 0;
    if (alpha < 200) uncovered++;
  }
  assert.equal(uncovered, 0, 'Underwear must remain covered');
  const row = 41;
  const covered = Array.from({ length: 368 }, (_, x) => x).filter(x => dress.data[(row * 368 + x) * 4 + 3] > 200);
  assert.ok(covered.at(-1) - covered[0] > 260, 'Neckline spans the cork');
});
