import test from 'node:test';
import assert from 'node:assert/strict';
import { vestDimensions, vestParts, vestPattern, vestFit } from '../apps/web/src/lib/vest-pattern.mjs';
import { wearableSuggestions, wearableFields, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

test('el chaleco tiene delanteros en espejo, espalda y piezas de cierre',()=>{
  for (const [pieceWidth,garmentHeight] of [[60,24],[75,25],[96,32],[400,250]]) {
    const values={pieceWidth,garmentHeight}, d=vestDimensions(pieceWidth,garmentHeight);
    const parts=vestParts(values), pattern=vestPattern(values);
    assert.deepEqual(parts.map(p=>p.letter),['A','B','C','D','E','F']);
    assert.equal(parts[0].width,parts[1].width);
    assert.ok(Math.abs((parts[2].width-4)-2*(parts[0].width-4))<.02);
    assert.ok(Math.abs(d.width-pieceWidth-d.ease)<.02);
    assert.ok(parts.every(p=>p.width>0 && p.height>0 && !/NaN|Infinity/.test(p.path+p.guide)));
    assert.ok(parts.every(p=>p.guide));
    assert.deepEqual(pattern.labels.map(l=>l.text),['A','B','C','D','E','F']);
    assert.equal(makeWearablePattern('vest',values).path,pattern.path);
    assert.match(corkPrintMarkup(pattern,'Chaleco'),/Bolsillos ×2/);
  }
  assert.notEqual(vestPattern({pieceWidth:75,garmentHeight:25}).path,vestPattern({pieceWidth:96,garmentHeight:32}).path);
});
test('la guía admite medidas útiles y explica cada unión',()=>{
  assert.deepEqual(vestFit(wearableSuggestions('vest',75,45)),[]);
  assert.ok(vestFit({pieceWidth:40,garmentHeight:18}).length);
  assert.deepEqual(wearableFields('vest').map(f=>[f[0],f[2],f[3]]),[['pieceWidth',60,400],['garmentHeight',24,250]]);
  const recipe=wearableRecipes.find(r=>r.patternKind==='vest');
  assert.equal(recipe.steps.length,8);
  assert.equal(recipe.measureSet,'vest');
  assert.equal(stepMeasures.vest.length,8);
});
