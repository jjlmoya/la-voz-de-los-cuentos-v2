import test from 'node:test';
import assert from 'node:assert/strict';
import { bowParts } from '../apps/web/src/lib/bow-parts.mjs';
import { wearableSuggestions, wearableExtraPattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

test('el lazo imprime la banda y la estrella y enseña todas las uniones', () => {
  const values=wearableSuggestions('bow',75,45), parts=bowParts(values);
  const extra=wearableExtraPattern('bow',values);
  assert.deepEqual(parts.map(p=>p.key),['bow','band','star']);
  assert.ok(extra.path.includes(parts[1].path));
  assert.ok(extra.path.includes(parts[2].path));
  assert.equal((parts[2].path.match(/[ML]/g)??[]).length,10);
  assert.notEqual(bowParts({...values,garmentHeight:values.garmentHeight+3})[2].path,parts[2].path);
  const guide=wearableRecipes.find(item=>item.patternKind==='bow');
  assert.equal(guide.steps.length,stepMeasures[guide.measureSet].length);
  assert.deepEqual(guide.steps.map(([scene])=>scene),['measure','prepare','cut','gather','band','star','assemble']);
});
