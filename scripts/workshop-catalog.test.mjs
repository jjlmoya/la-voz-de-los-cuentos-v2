import test from 'node:test';
import assert from 'node:assert/strict';
import { workshopCategories, workshopRoutes, guidesInCategory, guideHref, workshopHomeHref } from '../apps/web/src/lib/workshop-catalog.mjs';
import { workshopGuides, workshopMeasurements, selectedGuidePattern, guideFields, stepMeasures, makeWorkshopStrip } from '../apps/web/src/lib/cork-guides.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';

test('workshop catalog has unique routes and every guide belongs to a category', () => {
  const routes = workshopRoutes();
  assert.equal(routes.length, workshopGuides.length);
  assert.equal(new Set(routes.map(route => route.href)).size, routes.length);
  assert.equal(new Set(workshopCategories.map(category => category.id)).size, workshopCategories.length);
  for (const route of routes) {
    assert.ok(route.category);
    assert.ok(guidesInCategory(route.category.id).includes(route.guide));
    assert.equal(route.href, guideHref(route.guide.id));
    assert.match(route.href, /^\/taller-de-corcho\/[a-z-]+\/[a-z0-9-]+\/$/);
    assert.ok(guideFields[route.guide.fieldSet]);
    assert.equal(stepMeasures[route.guide.measureSet].length, route.guide.steps.length);
  }
  assert.equal(guideHref('missing'), undefined);
  for (const category of workshopCategories) assert.equal(workshopHomeHref(category.id), '/taller-de-corcho/#' + category.id);
});

test('each guide produces a printable pattern from the measured cork', () => {
  const small = { circumference: 75, bodyHeight: 45, ...workshopMeasurements(75, 45, 14) };
  const large = { circumference: 120, bodyHeight: 70, ...workshopMeasurements(120, 70, 21) };
  for (const guide of workshopGuides) {
    const a = selectedGuidePattern(guide.template, small, guide.patternKind);
    const b = selectedGuidePattern(guide.template, large, guide.patternKind);
    assert.ok(b.width > a.width);
    assert.ok(a.path);
    assert.match(corkPrintMarkup(a, guide.title), /20 mm/);
  }
});

test('collar strips have an eight millimeter fold and cut tabs', () => {
  const collar = makeWorkshopStrip(83, 16, true);
  assert.match(collar.guide, /M2 10H85/);
  assert.match(collar.path, /v-8/);
  const band = makeWorkshopStrip(83, 8);
  assert.equal(band.guide, '');
  assert.equal(band.width, 87);
});

test('catalog search includes the colors and tools in the measured materials list', async () => {
  const {guideSearchText, matchesCatalogSearch} = await import('../apps/web/src/lib/workshop-catalog.mjs');
  const wizard = workshopGuides.find(guide => guide.id === 'ropa-hat-mago');
  assert.ok(wizard);
  assert.equal(matchesCatalogSearch(guideSearchText(wizard), 'violeta cartón'), true);
});
