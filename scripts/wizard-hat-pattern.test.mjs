import test from 'node:test';
import assert from 'node:assert/strict';
import { wizardDimensions, wizardParts, wizardPattern, wizardFit } from '../apps/web/src/lib/wizard-hat-pattern.mjs';
import { wearableSuggestions, wearableFields, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

test('la copa curvada, el ala y la cinta comparten el contorno de montaje',()=>{
  for (const [pieceWidth,garmentHeight,wizardBrimWidth] of [[40,25,5],[75,25,11],[96,32,14],[400,200,60]]) {
    const values={pieceWidth,garmentHeight,wizardBrimWidth}, dims=wizardDimensions(pieceWidth,garmentHeight,wizardBrimWidth);
    const parts=wizardParts(values), pattern=wizardPattern(values);
    assert.deepEqual(parts.map(p=>p.letter),['A','B','C','D']);
    assert.ok(Math.abs((parts[0].width-4)*2-dims.opening)<.02);
    assert.ok(Math.abs((parts[1].width-4)/2-dims.radius-wizardBrimWidth)<.02);
    assert.ok(Math.abs(parts[2].width-4-dims.opening-dims.overlap)<.02);
    assert.ok(parts.every(p=>p.width>0 && p.height>0 && !/NaN|Infinity/.test(p.path+p.guide)));
    assert.equal(makeWearablePattern('cone',values).path,pattern.path);
    assert.match(corkPrintMarkup(pattern,'Gorro'),/A Copa ×2/);
  }
  const values=wearableSuggestions('cone',75,45);
  assert.notEqual(wizardPattern(values).path,wizardPattern({...values,wizardBrimWidth:20}).path);
});
test('el tutorial incluye el refuerzo y la medida del ala',()=>{
  assert.deepEqual(wizardFit(wearableSuggestions('cone',75,45)),[]);
  assert.ok(wizardFit({pieceWidth:30,garmentHeight:15,wizardBrimWidth:2}).length);
  assert.deepEqual(wearableFields('cone').map(f=>[f[0],f[2],f[3]]),[
    ['pieceWidth',40,400],['garmentHeight',25,200],['wizardBrimWidth',5,60]]);
  const recipe=wearableRecipes.find(r=>r.patternKind==='cone');
  assert.equal(recipe.steps.length,8);
  assert.equal(recipe.measureSet,'cone');
  assert.equal(stepMeasures.cone.length,8);
  assert.ok(recipe.materials.some(([key])=>key==='card'));
});
