import test from 'node:test';
import assert from 'node:assert/strict';
import { structuredHatParts } from '../apps/web/src/lib/structured-hat-parts.mjs';
import { wearableSuggestions, makeWearablePattern, wearableExtraPattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableMaterialList } from '../apps/web/src/lib/wearable-materials.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

for (const kind of ['top-hat','feather-hat']) {
  test(kind + ' conserva piezas y medidas en las escenas', () => {
    const values=wearableSuggestions(kind,75,45);
    const parts=structuredHatParts(kind,values);
    const guide=wearableRecipes.find(item=>item.patternKind===kind);
    assert.deepEqual(parts.map(p=>p.key),kind==='top-hat'?['brim','crown','lid','ribbon']:['body','feather']);
    assert.equal(parts[0].path,makeWearablePattern(kind,values).path);
    assert.ok(parts.every(p=>p.width>0 && p.height>0 && p.path));
    assert.ok(wearableExtraPattern(kind,values).path);
    assert.equal(guide.steps.length,stepMeasures[guide.measureSet].length);
    assert.equal(guide.steps.length,7);
    const field=kind==='top-hat'?'capHeight':'featherLength';
    assert.notEqual(structuredHatParts(kind,{...values,[field]:values[field]+3})[1].path,parts[1].path);
    assert.ok(wearableMaterialList(guide,values).some(([type])=>type==='felt'));
  });
}
