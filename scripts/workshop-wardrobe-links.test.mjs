import test from 'node:test';
import assert from 'node:assert/strict';
import { wardrobe } from '../apps/web/src/lib/wardrobe.ts';
import { wearableHref, wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { outfit } from '../apps/web/src/scripts/cork.ts';
import { wardrobeBasics } from '../apps/web/src/lib/wardrobe-pieces.mjs';
import { workshopRoutes } from '../apps/web/src/lib/workshop-catalog.mjs';

test('each wardrobe reward has a physical guide', () => {
  for (const item of wardrobe) {
    const guide = wearableRecipes.find(piece => piece.slot === item.slot && piece.value === item.value);
    assert.ok(guide, item.title);
    assert.ok(wearableHref(item.slot, item.value), item.title);
  }
});
test('all digital clothing and shoe choices resolve to published workshop routes', () => {
  const routes=new Set(workshopRoutes().map(route=>route.href));
  const choices=[...wardrobeBasics.map(([slot,value])=>[slot,value]),...wardrobe.map(item=>[item.slot,item.value]),
    ...['natural','azul','verde','rojo','boots'].map(value=>['shoes',value])];
  for (const [slot,value] of choices) {
    const href=wearableHref(slot,value);
    assert.ok(href,slot+':'+value);
    assert.ok(routes.has(href),href);
  }
});

test('saved reward hats and jacket survive restoring the digital outfit', () => {
  for (const hat of ['copa', 'pluma']) {
    const saved = {hat, coat:'#7452ad'};
    const restored = outfit({getItem: () => JSON.stringify(saved)});
    assert.equal(restored.hat, hat);
    assert.equal(restored.coat, saved.coat);
  }
});
