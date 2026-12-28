import test from 'node:test';
import assert from 'node:assert/strict';
import { dressParts, dressPattern, dressFit } from '../apps/web/src/lib/dress-pattern.mjs';
import { wearableSuggestions, makeWearablePattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { wearableRecipes } from '../apps/web/src/lib/workshop-wearables.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';

test('el vestido tiene mangas integradas, espalda abierta y bordado según el armario',()=>{
  const values=wearableSuggestions('dress',96,58);
  const [a,b,c]=dressParts(values);
  assert.deepEqual([a.letter,b.letter,c.letter],['A','B','C']);
  assert.ok(Math.abs((b.width+c.width)-a.width) < 10);
  assert.notEqual(dressPattern({...values,dressMotif:'flower'}).guide,dressPattern({...values,dressMotif:'moon'}).guide);
  assert.equal(makeWearablePattern('dress',values).kind,'dress');
  assert.match(corkPrintMarkup(dressPattern(values),'Vestido'),/B y C Espalda/);
  assert.deepEqual(wearableRecipes.filter(x=>x.patternKind==='dress').map(x=>x.dressMotif),['flower','moon']);
});
test('el ajuste y las medidas del vestido se pueden verificar antes de imprimir',()=>{
  const small=wearableSuggestions('dress',75,45), large=wearableSuggestions('dress',120,70);
  assert.ok(dressPattern(large).width>dressPattern(small).width);
  assert.ok(dressPattern(large).canvasHeight>dressPattern(small).canvasHeight);
  assert.deepEqual(dressFit(small),[]);
  assert.ok(dressFit({pieceWidth:20,garmentHeight:10}).length);
});
