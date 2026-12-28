import test from 'node:test';
import assert from 'node:assert/strict';
import { capeDimensions, leafCapeParts, leafCapePattern, leafCapeFit } from '../apps/web/src/lib/leaf-cape-pattern.mjs';
import { wearableSuggestions, wearableFields, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { stepMeasures } from '../apps/web/src/lib/cork-guides.mjs';

test('la capa incluye solape, hojas independientes y dimensiones dinámicas', () => {
  for (const [pieceWidth,garmentHeight] of [[40,20],[75,32],[96,41],[400,250],[400,20],[40,250]]) {
    const values={pieceWidth,garmentHeight};
    const dimensions=capeDimensions(pieceWidth);
    assert.ok(dimensions.overlap>0);
    assert.ok(Math.abs(dimensions.trimLength-pieceWidth-dimensions.overlap)<.02);
    const parts=leafCapeParts(values), pattern=leafCapePattern(values);
    assert.deepEqual(parts.map(p=>p.letter),['A','B','C']);
    for (const p of parts) {
      assert.ok(p.width>0 && p.height>0 && !/NaN|Infinity/.test(p.path+p.guide));
    }
    assert.ok(parts[0].guide && parts[0].embroidery);
    assert.ok(pattern.width>0 && pattern.canvasHeight>0);
    assert.deepEqual(pattern.labels.map(l=>l.text),['A','B','C']);
    assert.equal(makeWearablePattern('cape',values).path,pattern.path);
    assert.match(corkPrintMarkup(pattern,'Capa'),/Hoja grande ×4/);
  }
  assert.notEqual(leafCapePattern({pieceWidth:75,garmentHeight:32}).path,leafCapePattern({pieceWidth:96,garmentHeight:32}).path);
  assert.notEqual(leafCapePattern({pieceWidth:75,garmentHeight:32}).path,leafCapePattern({pieceWidth:75,garmentHeight:41}).path);
});
test('la guía explica los cortes y el cordón calculado', () => {
  const values=wearableSuggestions('cape',75,45);
  assert.equal(values.capeTrimLength,capeDimensions(75).trimLength);
  assert.deepEqual(leafCapeFit(values),[]);
  assert.ok(leafCapeFit({pieceWidth:30,garmentHeight:20}).length);
  assert.deepEqual(wearableFields('cape').map(f=>f[0]),['pieceWidth','garmentHeight']);
  const recipe=wearableRecipes.find(r=>r.patternKind==='cape');
  assert.equal(recipe.steps.length,7);
  assert.equal(recipe.measureSet,'cape');
  assert.equal(stepMeasures.cape[4][0][0],'capeTrimLength');
});
