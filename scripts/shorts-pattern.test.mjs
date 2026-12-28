import test from 'node:test';
import assert from 'node:assert/strict';
import { shortsDimensions, shortsParts, shortsPattern, shortsFit } from '../apps/web/src/lib/shorts-pattern.mjs';
import { wearableSuggestions, wearableFields, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

test('los paneles y la banda se ajustan a la cintura y conservan los lunares',()=>{
  for (const [pieceWidth,garmentHeight] of [[60,18],[75,18],[96,20],[400,250]]) {
    const values={pieceWidth,garmentHeight}, d=shortsDimensions(pieceWidth,garmentHeight);
    const [a,b]=shortsParts(values), pattern=shortsPattern(values);
    assert.ok(d.band>pieceWidth);
    assert.ok(Math.abs((b.width-4)-d.band)<.02);
    assert.ok(Math.abs((a.width-4)*.88-.55*d.band)<.02);
    assert.ok(a.dots.length>10 && b.dots.length>=3);
    for (const p of [a,b]) {
      assert.ok(!/NaN|Infinity/.test(p.path+p.guide));
      assert.ok(p.dots.every(({x,y,r})=>x-r>=0 && y-r>=0 && x+r<=p.width && y+r<=p.height));
    }
    assert.equal(makeWearablePattern('shorts',values).path,pattern.path);
    assert.match(corkPrintMarkup(pattern,'Calzoncillos'),/Círculos discontinuos|círculos discontinuos/);
  }
  assert.notEqual(shortsPattern({pieceWidth:75,garmentHeight:18}).path,shortsPattern({pieceWidth:96,garmentHeight:20}).path);
});
test('la guía explica la pintura, las uniones y el montaje',()=>{
  assert.deepEqual(shortsFit(wearableSuggestions('shorts',75,45)),[]);
  assert.ok(shortsFit({pieceWidth:40,garmentHeight:10}).length);
  assert.deepEqual(wearableFields('shorts').map(f=>[f[0],f[2],f[3]]),[['pieceWidth',60,400],['garmentHeight',18,250]]);
  const recipe=wearableRecipes.find(r=>r.patternKind==='shorts');
  assert.equal(recipe.steps.length,8);
  assert.equal(recipe.measureSet,'shorts');
  assert.equal(stepMeasures.shorts.length,8);
  assert.ok(recipe.materials.some(([key])=>key==='paint'));
});
