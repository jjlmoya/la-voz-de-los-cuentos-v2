import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const book = await read('apps/web/src/styles/book.css');
const reader = await read('apps/web/src/components/BookReader.astro');
const script = await read('apps/web/src/scripts/reader.ts');
const saga = await read('apps/web/src/components/SagaCard.astro');
const cards = await read('apps/web/src/styles/saga-cards.css');

test('la apertura visible determina la altura del libro para todos los cuentos', () => {
  assert.doesNotMatch(book, /\.storybook\[data-story-id=/);
  assert.match(book, /\.book-spread\s*\{[^}]*align-items:stretch/);
  assert.match(book, /\.storybook > \.book-spread:not\(\[data-active\]\),[^}]*\{\s*display:none\s*!important/);
  assert.match(book, /\.book-picture \.illustration-artwork > img\s*\{[^}]*width: 100%;[^}]*height: 100%;[^}]*object-fit: cover/);
  assert.match(book, /@media \(max-width: 940px\)[\s\S]*?\.book-spread\s*\{[^}]*flex-direction: column/);
});

test('los controles de hoja siguen al libro y actualizan la página activa', () => {
  const start = reader.indexOf('class="storybook"');
  const controls = reader.indexOf('class="book-toolbar"');
  assert.ok(start >= 0 && controls > start);
  assert.match(reader.slice(controls), /data-book-previous[\s\S]*?data-reading-progress[\s\S]*?data-book-next/);
  assert.doesNotMatch(book, /\.book-toolbar\s*\{[^}]*position:\s*(fixed|sticky)/);
  assert.match(script, /query\('\[data-book-next\]'\)\.addEventListener/);
  assert.match(script, /query\('\[data-book-previous\]'\)\.addEventListener/);
  assert.match(script, /spread\.dataset\.active = ''/);
});

test('las tarjetas usan los datos de cada saga y se adaptan al ancho', () => {
  assert.match(saga, /saga\.logline/);
  assert.match(saga, /world\.title/);
  assert.match(saga, /sagaHref\(saga\)/);
  assert.match(cards, /\.saga-card-art img\s*\{[^}]*height:100%;[^}]*object-fit:cover/);
  assert.match(cards, /@media \(max-width:850px\)\s*\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)/);
});
