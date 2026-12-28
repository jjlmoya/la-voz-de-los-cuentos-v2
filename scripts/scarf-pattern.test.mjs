import test from 'node:test';
import assert from 'node:assert/strict';
import { scarfDimensions, scarfParts, scarfPattern, scarfFit } from '../apps/web/src/lib/scarf-pattern.mjs';
import { wearableSuggestions, wearableFields, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

test('el pañuelo incluye banda con solape, extremos en espejo y envoltura',()=>{
  for (const [pieceWidth,garmentHeight,scarfTailLength] of [[40,6,10],[75,7,19],[96,10,26],[400,40,150]]) {
    const values={pieceWidth,garmentHeight,scarfTailLength};
    const d=scarfDimensions(pieceWidth,garmentHeight,scarfTailLength), parts=scarfParts(values), pattern=scarfPattern(values);
    assert.ok(Math.abs(d.bandLength-pieceWidth-d.overlap)<.02);
    assert.deepEqual(parts.map(p=>p.letter),['A','B','C','D']);
    assert.equal(parts[1].width,parts[2].width);
    assert.equal(parts[1].height,parts[2].height);
    assert.ok(parts.every(p=>p.width>0 && p.height>0 && !/NaN|Infinity/.test(p.path+p.guide)));
    assert.equal(makeWearablePattern('scarf',values).path,pattern.path);
    assert.match(corkPrintMarkup(pattern,'Pañuelo'),/B y C Extremos/);
  }
  const values=wearableSuggestions('scarf',75,45);
  assert.notEqual(scarfPattern(values).path,scarfPattern({...values,scarfTailLength:30}).path);
});
test('el pañuelo permite ajustar el cuello, la banda y los extremos',()=>{
  const values=wearableSuggestions('scarf',75,45);
  assert.deepEqual(scarfFit(values),[]);
  assert.ok(scarfFit({pieceWidth:30,garmentHeight:5,scarfTailLength:8}).length);
  assert.deepEqual(wearableFields('scarf').map(f=>[f[0],f[2],f[3]]),[
    ['pieceWidth',40,400],['garmentHeight',6,40],['scarfTailLength',10,150]]);
  const recipe=wearableRecipes.find(r=>r.patternKind==='scarf');
  assert.equal(recipe.steps.length,8);
  assert.equal(recipe.measureSet,'scarf');
  assert.equal(stepMeasures.scarf.length,8);
});
