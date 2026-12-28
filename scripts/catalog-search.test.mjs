import test from 'node:test';
import assert from 'node:assert/strict';
import { workshopRoutes, normalizeCatalogText, guideSearchText, matchesCatalogSearch } from '../apps/web/src/lib/workshop-catalog.mjs';

test('search ignores accents, punctuation and word order', () => {
  assert.equal(normalizeCatalogText('  PAÑUELO, de FIELTRO! '), 'panuelo de fieltro');
  assert.ok(matchesCatalogSearch('Pañuelo de fieltro', 'fieltro panuelo'));
  assert.ok(!matchesCatalogSearch('Pañuelo de fieltro', 'panuelo cartón'));
  assert.ok(matchesCatalogSearch('Pañuelo', ''));
});

test('every guide can be found by title and category', () => {
  for (const { guide, category } of workshopRoutes()) {
    const text = guideSearchText(guide);
    assert.ok(matchesCatalogSearch(text, guide.title), guide.title);
    assert.ok(matchesCatalogSearch(text, category.title), guide.title);
  }
});

test('everyday workshop terms find the relevant physical guides', () => {
  const routes = workshopRoutes();
  const find = query => routes.filter(({guide}) => matchesCatalogSearch(guideSearchText(guide), query)).map(({guide}) => guide.id);
  assert.ok(find('patas').includes('base'));
  assert.ok(find('pintar ojos').includes('face'));
  assert.ok(find('cordón manos').includes('arms'));
  assert.ok(find('fieltro gafas').includes('ropa-accessory-gafas'));
});
