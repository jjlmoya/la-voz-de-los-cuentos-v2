import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrowViolations } from './lint-ui.mjs';

test('rejects literal and encoded decorative arrows with line numbers', () => {
  assert.deepEqual(arrowViolations('Explorar Pendaria ↗\nLeer →\n&#8594;\n&#x2197;\n&rarr;\n&RightArrow;'), [1, 2, 3, 4, 5, 6]);
});

test('keeps functional navigation icons and ordinary markup', () => {
  assert.deepEqual(arrowViolations('<Icon name="arrow-left" />\n<button>Volver</button>\n() => next()\nDía &amp; noche'), []);
});
