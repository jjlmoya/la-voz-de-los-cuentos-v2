import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWorkshop, activeCork, newCorkProfile } from '../apps/web/src/lib/workshop-profiles.mjs';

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
