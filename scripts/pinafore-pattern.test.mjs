import test from 'node:test';
import assert from 'node:assert/strict';
import { pinaforeParts, pinaforePattern, pinaforeFit, pinaforePlacement, maxPinaforeStrapWidth } from '../apps/web/src/lib/pinafore-pattern.mjs';
import { wearableSuggestions, wearableExtraPattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { normalizeWorkshop } from '../apps/web/src/lib/workshop-profiles.mjs';

test('pinafore parts scale with the cork and include the sewing overlaps', () => {
  for (const [circumference, bodyHeight] of [[20,10],[75,45],[120,70],[400,250]]) {
    const values=wearableSuggestions('pinafore',circumference,bodyHeight);
    const [body,bib,pocket,strap]=pinaforeParts(values);
    assert.ok(body.width > values.pieceWidth);
    assert.ok(Math.abs(body.height + bib.height - 3 - values.garmentHeight) < .15 || values.garmentHeight < 16);
    assert.ok(pocket.width < bib.width && pocket.height < bib.height);
    assert.equal(strap.width,values.strapWidth);
    assert.equal(strap.height,values.strapLength);
    assert.deepEqual(pinaforeFit(values),[]);
    const pattern=pinaforePattern(values);
    assert.ok(!/NaN|undefined|Infinity|[a-z]/.test(pattern.path + pattern.guide));
    assert.deepEqual(pattern.labels.map(label=>label.text),['A','B','C','D','D']);
    const printed=corkPrintMarkup(pattern,'Peto');
    assert.match(printed,/C Bolsillo/);
    assert.match(printed,/Corta dos D/);
  }
});

test('rejects straps wider than the bib can accommodate and saves small widths', () => {
  const values={...wearableSuggestions('pinafore',75,45),strapWidth:20};
  assert.equal(pinaforeFit(values).length,1);
  const state=normalizeWorkshop({profiles:[{id:'uno',name:'Uno',circumference:20,bodyHeight:10,overrides:{peto:{strapWidth:2}}}],activeId:'uno'});
  assert.equal(state.profiles[0].overrides.peto.strapWidth,2);
  const extra=wearableExtraPattern('pinafore',values);
  assert.ok(extra.guide && extra.width > values.strapWidth*2);
});

test('the maximum selectable strap width fits the bib at every cork size', () => {
  for (const [circumference, height] of [[20,10],[75,45],[120,70],[400,250]]) {
    const values=wearableSuggestions('pinafore',circumference,height);
    const max=maxPinaforeStrapWidth(values);
    assert.ok(max >= 2 && max <= 20);
    assert.deepEqual(pinaforeFit({...values,strapWidth:max}),[]);
    if (max < 20) assert.equal(pinaforeFit({...values,strapWidth:max+.1}).length,1);
  }
});

test('placement gives front and back heights from the base and detects short corks', () => {
  const placement = pinaforePlacement(wearableSuggestions('pinafore',75,45),45);
  assert.equal(placement.fits,true);
  assert.ok(placement.front > placement.back && placement.front <= 45);
  assert.equal(pinaforePlacement(wearableSuggestions('pinafore',20,10),10).fits,false);
  const snug = pinaforePlacement({pieceWidth:75,garmentHeight:16},16);
  assert.equal(snug.fits,true);
  assert.equal(snug.front,16);
});
