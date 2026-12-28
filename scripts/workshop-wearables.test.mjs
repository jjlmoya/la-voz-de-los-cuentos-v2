import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { wearableRecipes, wearableHref } from '../apps/web/src/lib/workshop-wearables.mjs';
import { makeWearablePattern, wearableSuggestions, wearableExtraPattern, wearableKinds } from '../apps/web/src/lib/wearable-patterns.mjs';

test('every wearable references an existing digital asset and a scalable pattern', () => {
  const hrefs=new Set();
  for (const recipe of wearableRecipes) {
    assert.ok(existsSync('apps/web/public'+recipe.digital),recipe.digital);
    assert.ok(wearableKinds[recipe.patternKind],recipe.patternKind);
    const href=wearableHref(recipe.slot,recipe.value);
    assert.ok(!hrefs.has(href),href);
    hrefs.add(href);
    const a=makeWearablePattern(recipe.patternKind,wearableSuggestions(recipe.patternKind,75,45));
    const b=makeWearablePattern(recipe.patternKind,wearableSuggestions(recipe.patternKind,120,70));
    assert.ok(a.path && Number.isFinite(a.width) && Number.isFinite(a.canvasHeight),recipe.title);
    assert.ok(b.width>a.width || (recipe.patternKind === 'brim' && b.canvasHeight>a.canvasHeight),recipe.title);
  }
  assert.equal(wearableHref('hat','corona'),'/taller-de-corcho/ropa/corona/');
  assert.equal(wearableHref('scene','bosque'),undefined);
});
test('additional parts are printable for pieces that need them', () => {
  for (const kind of ['bow','glasses','pinafore']) {
    assert.ok(wearableExtraPattern(kind,{circumference:75,bodyHeight:45}).path);
  }
});

test('auxiliary parts follow the edited measurements', async () => {
  const { wearableFields } = await import('../apps/web/src/lib/wearable-patterns.mjs');
  const fields = kind => wearableFields(kind).map(([key]) => key);
  assert.ok(!fields('dress').includes('strapLength'));
  assert.ok(fields('pinafore').includes('strapLength'));
  assert.ok(fields('glasses').includes('templeLength'));
  assert.ok(fields('brim').includes('capHeight'));
  const base={circumference:75,bodyHeight:45,pieceWidth:75,garmentHeight:15};
  assert.notDeepEqual(wearableExtraPattern('pinafore',{...base,strapLength:20}),wearableExtraPattern('pinafore',{...base,strapLength:40}));
  assert.notDeepEqual(wearableExtraPattern('glasses',{...base,bandLength:70,templeLength:20}),wearableExtraPattern('glasses',{...base,bandLength:80,templeLength:30}));
  assert.notDeepEqual(makeWearablePattern('brim',{...base,capHeight:10}),makeWearablePattern('brim',{...base,pieceWidth:100,capHeight:18}));
  const dress=wearableSuggestions('dress',75,45);
  assert.notEqual(makeWearablePattern('dress',{...dress,garmentHeight:20}).canvasHeight,makeWearablePattern('dress',{...dress,garmentHeight:40}).canvasHeight);
  assert.notEqual(makeWearablePattern('shoe',base).path,makeWearablePattern('boots',base).path);
});
