import test from 'node:test';
import assert from 'node:assert/strict';
import { wearableSuggestions, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableMaterialList } from '../apps/web/src/lib/wearable-materials.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

for (const kind of ['shoe','boots']) {
  test(kind + ' tiene pareja en espejo, pestañas y soporte rígido', () => {
    const guide = wearableRecipes.find(item => item.patternKind === kind);
    const small = wearableSuggestions(kind,75,45), large = wearableSuggestions(kind,120,70);
    const pattern = makeWearablePattern(kind,small);
    assert.ok(makeWearablePattern(kind,large).width > pattern.width);
    assert.ok(pattern.guide);
    assert.deepEqual(guide.steps.map(([scene]) => scene),['measure','prepare','cut','tab','sew','attach','assemble']);
    assert.equal(stepMeasures[guide.measureSet].length,guide.steps.length);
    const materials = wearableMaterialList(guide,small);
    assert.ok(materials.some(([type,label]) => type === 'paper' && label.includes('6 × 4 mm')));
    assert.ok(materials.some(([type]) => type === 'tape'));
    assert.ok(materials.some(([type]) => type === 'thread'));
  });
}
