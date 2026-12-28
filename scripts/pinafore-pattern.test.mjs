import test from 'node:test';
import assert from 'node:assert/strict';
import { pinaforeParts, pinaforePattern, pinaforeFit, pinaforePlacement, pinaforeWrapGeometry, maxPinaforeStrapWidth } from '../apps/web/src/lib/pinafore-pattern.mjs';
import { wearableSuggestions, wearableExtraPattern } from '../apps/web/src/lib/wearable-patterns.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { normalizeWorkshop } from '../apps/web/src/lib/workshop-profiles.mjs';

test('the curved wrap includes overlap and a modest flare at every size', () => {
  for (const [circumference, height] of [[20,10],[75,45],[120,70],[400,250]]) {
    const values=wearableSuggestions('pinafore',circumference,height);
    const wrap=pinaforeWrapGeometry(values), [body,pocket,strap]=pinaforeParts(values);
    assert.ok(wrap.top > 0 && wrap.width > wrap.top);
    assert.ok(wrap.height > wrap.heightOnCork);
    assert.ok(wrap.hemLength > wrap.topLength && wrap.hemLength <= wrap.topLength + circumference*.5 + .01);
    assert.ok(wrap.overlap > 0);
    assert.match(body.path,/A/);
    assert.ok(pocket.width < body.width && pocket.height < body.height);
    assert.equal(strap.width,values.strapWidth);
    assert.equal(strap.height,values.strapLength);
    assert.deepEqual(pinaforeFit(values),[]);
    const pattern=pinaforePattern(values);
    assert.ok(!/NaN|undefined|Infinity|[a-z]/.test(pattern.path + pattern.guide));
    assert.deepEqual(pattern.labels.map(label=>label.text),['A','B','C']);
    const printed=corkPrintMarkup(pattern,'Peto');
    assert.match(printed,/Falda curva/);
    assert.match(printed,/Tira continua ×1/);
  }
});

test('rejects an oversized strip and preserves small widths', () => {
  const values={...wearableSuggestions('pinafore',75,45),strapWidth:20};
  assert.equal(pinaforeFit(values).length,1);
  const state=normalizeWorkshop({profiles:[{id:'uno',name:'Uno',circumference:20,bodyHeight:10,overrides:{peto:{strapWidth:2}}}],activeId:'uno'});
  assert.equal(state.profiles[0].overrides.peto.strapWidth,2);
  const extra=wearableExtraPattern('pinafore',values);
  assert.ok(extra.guide && extra.width > values.strapWidth);
});

test('the maximum selectable strip width fits at every cork size', () => {
  for (const [circumference,height] of [[20,10],[75,45],[120,70],[400,250]]) {
    const values=wearableSuggestions('pinafore',circumference,height);
    const max=maxPinaforeStrapWidth(values);
    assert.ok(max >= 2 && max <= 20);
    assert.deepEqual(pinaforeFit({...values,strapWidth:max}),[]);
    if (max < 20) assert.equal(pinaforeFit({...values,strapWidth:max+.1}).length,1);
  }
});

test('placement leaves the upper cork free and detects a short cork', () => {
  const placement=pinaforePlacement(wearableSuggestions('pinafore',75,45),45);
  assert.equal(placement.fits,true);
  assert.equal(placement.front,placement.back);
  assert.ok(placement.front < 45);
  assert.equal(pinaforePlacement({pieceWidth:75,garmentHeight:32},10).fits,false);
  assert.equal(pinaforePlacement({pieceWidth:75,garmentHeight:16},16).fits,true);
});
