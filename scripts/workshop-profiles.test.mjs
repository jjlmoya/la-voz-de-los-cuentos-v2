import test from 'node:test';
import assert from 'node:assert/strict';
import { addCorkProfile, corkPresets, normalizeWorkshop, activeCork, newCorkProfile, updateCorkDimensions, needsCorkFitReview, reviewCorkFit } from '../apps/web/src/lib/workshop-profiles.mjs';

test('migrates the old measurements and per-guide overrides', () => {
  const state = normalizeWorkshop(null, {circumference:92,bodyHeight:54,overrides:{crown:{crownHeight:17}}});
  assert.equal(activeCork(state).circumference,92);
  assert.equal(activeCork(state).overrides.crown.crownHeight,17);
});
test('keeps multiple named corks and their independent adjustments', () => {
  const first=newCorkProfile('one','Uno'), second=newCorkProfile('two','Dos');
  first.overrides.face={faceWidth:18};
  second.overrides.face={faceWidth:22};
  const state=normalizeWorkshop({profiles:[first,second],activeId:'two'});
  assert.equal(activeCork(state).name,'Dos');
  assert.equal(activeCork(state).overrides.face.faceWidth,22);
  state.activeId='one';
  assert.equal(activeCork(state).overrides.face.faceWidth,18);
});
test('recovers from invalid records and duplicate ids', () => {
  const state=normalizeWorkshop({activeId:'missing',profiles:[null,{id:'one',name:'',circumference:-1},{id:'one'}]});
  assert.equal(state.profiles.length,1);
  assert.equal(activeCork(state).circumference,75);
});
test('changing dimensions preserves adjustments and requests a fresh review', () => {
  const cork=newCorkProfile('one');
  cork.overrides.peto={strapLength:60};
  assert.equal(updateCorkDimensions(cork,75,45),false);
  assert.equal(updateCorkDimensions(cork,90,50),true);
  assert.equal(cork.fitRevision,1);
  assert.equal(needsCorkFitReview(cork,'peto'),true);
  assert.equal(cork.overrides.peto.strapLength,60);
  const restored=activeCork(normalizeWorkshop({profiles:[cork],activeId:'one'}));
  assert.equal(needsCorkFitReview(restored,'peto'),true);
  reviewCorkFit(restored,'peto');
  assert.equal(needsCorkFitReview(restored,'peto'),false);
  updateCorkDimensions(restored,95,50);
  assert.equal(needsCorkFitReview(restored,'peto'),true);
});

test('standard corks are independent and survive switching and reloading', () => {
  const state = normalizeWorkshop(null,null);
  const original = activeCork(state);
  original.overrides.crown = {height:19};
  for (const [i,preset] of corkPresets.entries()) {
    const cork = addCorkProfile(state, 'wine-'+i, preset);
    assert.equal(cork.circumference,75.4);
    assert.equal(cork.bodyHeight,[38,44,49][i]);
    assert.deepEqual(cork.overrides,{});
    updateCorkDimensions(cork,72,41);
  }
  const twin = addCorkProfile(state,'twin',corkPresets[1]);
  assert.equal(twin.name,'Clásico 2');
  const loaded = normalizeWorkshop(JSON.parse(JSON.stringify(state)),null);
  assert.equal(activeCork(loaded).bodyHeight,44);
  loaded.activeId='wine-1';
  assert.equal(activeCork(loaded).bodyHeight,41);
  loaded.activeId=original.id;
  assert.deepEqual(activeCork(loaded),original);
  assert.equal(addCorkProfile(loaded,'twin'),null);
});
