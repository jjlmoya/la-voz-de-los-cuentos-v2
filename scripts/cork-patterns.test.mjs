import test from 'node:test';
import assert from 'node:assert/strict';
import { corkPatterns, makeCorkPattern, patternTiles, printTile, craftSuggestions } from '../apps/web/src/lib/cork-patterns.mjs';

test('garments adapt to the measured cork and include an overlap', () => {
  for (const kind of Object.keys(corkPatterns)) {
    const small = makeCorkPattern(kind, { circumference: 60, bodyHeight: 40 });
    const large = makeCorkPattern(kind, { circumference: 120, bodyHeight: 80 });
    assert.ok(large.top > small.top);
    assert.ok(large.height > small.height);
    assert.equal(small.top, small.circumference + small.overlap);
    assert.ok(small.bottom >= small.top);
    assert.match(small.path, /^M[\d.]+ [\d.]+ .* Z$/);
  }
});

test('height is bounded and unknown garment falls back to crown', () => {
  const pattern = makeCorkPattern('unknown', { circumference: 75, bodyHeight: 45, height: 900 });
  assert.equal(pattern.kind, 'crown');
  assert.equal(pattern.height, 45);
});

test('print tiles cover the whole pattern with overlap', () => {
  const pattern = makeCorkPattern('cape', { circumference: 400, bodyHeight: 250, height: 250 });
  const tiles = patternTiles(pattern);
  assert.ok(tiles.length > 1);
  assert.equal(tiles[0].x, 0);
  assert.equal(tiles[0].y, 0);
  const last = tiles.at(-1);
  assert.ok(last.x + printTile.width >= pattern.width);
  assert.ok(last.y + printTile.height >= pattern.canvasHeight);
  assert.equal(tiles[1].x, printTile.width - printTile.overlap);
  assert.equal(tiles[last.columns].y, printTile.height - printTile.overlap);
});

test('suggested limb and base sizes scale with the cork', () => {
  const small = craftSuggestions(75, 45);
  const large = craftSuggestions(150, 90);
  for (const key of Object.keys(small)) assert.ok(large[key] > small[key]);
});

import { detailSizes, makeDetailPattern } from '../apps/web/src/lib/cork-details.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';

test('detail templates scale and preserve separate cutting and decoration lines', () => {
  const small = detailSizes(75, 45);
  const large = detailSizes(150, 90);
  for (const kind of Object.keys(small)) {
    assert.ok(large[kind].width > small[kind].width);
    assert.ok(large[kind].height > small[kind].height);
    const pattern = makeDetailPattern(kind, small[kind].width, small[kind].height);
    assert.ok(pattern.path.endsWith('Z'));
    assert.equal(Boolean(pattern.guide), kind === 'face');
    assert.equal(pattern.width, pattern.pieceWidth + 4);
  }
});

test('print output has physical dimensions, calibration and matching tile marks', () => {
  const pattern = makeCorkPattern('cape', { circumference: 400, bodyHeight: 250, height: 250 });
  const html = corkPrintMarkup(pattern, 'Capa');
  assert.equal((html.match(/class="pattern-sheet"/g) ?? []).length, patternTiles(pattern).length);
  assert.match(html, /width="180mm" height="220mm"/);
  assert.match(html, /M2 3h20/);
  assert.match(html, /Fila 2, columna 2/);
  const face = makeDetailPattern('face', 83, 14);
  assert.match(corkPrintMarkup(face, 'Banda de la cara'), /stroke-dasharray="1.5 1.5"/);
});
