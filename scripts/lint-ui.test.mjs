import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prohibitedSymbolViolations } from './lint-ui.mjs';

test('rejects literal and encoded arrows and emojis with line numbers', () => {
  const source = [
    `Explorar Pendaria ${String.fromCodePoint(0x2197)}`,
    `Leer ${String.fromCodePoint(0x2192)}`,
    '&' + '#8594;',
    '&' + '#x2197;',
    '&' + 'rarr;',
    '&' + 'RightArrow;',
    String.fromCodePoint(0x1f680),
    String.fromCodePoint(0x2764, 0xfe0f),
    String.fromCodePoint(0x1f1ea, 0x1f1f8),
  ].join('\n');
  assert.deepEqual(prohibitedSymbolViolations(source), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('allows existing icon names, plain text, code operators, and named HTML entities', () => {
  assert.deepEqual(prohibitedSymbolViolations('<Icon name="arrow-left" />\n<button>Volver</button>\n() => next()\nDía &amp; noche'), []);
});
