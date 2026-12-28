import test from 'node:test';
import assert from 'node:assert/strict';
import { wearableSuggestions, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableMaterialList } from '../apps/web/src/lib/wearable-materials.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';

for (const kind of ['violin','shovel']) {
  test(kind + ' adapta la silueta y enseña la unión a la mano', () => {
    const guide = wearableRecipes.find(item => item.patternKind === kind);
    const small = wearableSuggestions(kind,75,45);
    const large = wearableSuggestions(kind,110,70);
    assert.ok(small.garmentHeight > small.pieceWidth * 1.8);
    assert.ok(large.garmentHeight > small.garmentHeight);
    const pattern = makeWearablePattern(kind,small);
    assert.ok(pattern.canvasHeight > pattern.width * 1.8);
    assert.ok(guide.steps.some(([scene]) => scene === 'attach'));
    assert.ok(guide.steps.some(([scene]) => scene === 'join'));
    assert.ok(wearableMaterialList(guide,small).some(([type]) => type === 'thread'));
    if (kind === 'violin') {
      assert.equal((pattern.guide.match(/M/g) ?? []).length,4);
      assert.ok(guide.steps.some(([scene]) => scene === 'decorate'));
    } else {
      assert.ok(guide.steps.some(([scene]) => scene === 'cover'));
      assert.ok(wearableMaterialList(guide,small).some(([type]) => type === 'card'));
    }
  });
}
