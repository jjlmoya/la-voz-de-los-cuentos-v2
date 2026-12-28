import test from 'node:test';
import assert from 'node:assert/strict';
import {readGuideJourney,completeGuideStep,guideJourneyKey} from '../apps/web/src/lib/legacy-journey.mjs';
test('catalog journeys recover invalid data and keep progress when jumping',()=>{
  assert.deepEqual(readGuideJourney({current:90,completed:[0,0,-1,7,2]},4),{current:0,completed:[0,2]});
  assert.deepEqual(completeGuideStep({current:3,completed:[0]},4),{current:1,completed:[0,3]});
  assert.deepEqual(completeGuideStep({current:1,completed:[0,2,3]},4),{current:2,completed:[0,2,3,1]});
});
test('catalog progress is isolated by cork and guide',()=>{
  assert.notEqual(guideJourneyKey('a','capa'),guideJourneyKey('b','capa'));
  assert.notEqual(guideJourneyKey('a','capa'),guideJourneyKey('a','vestido'));
});

test('la decoración nueva de la corona conserva el trabajo anterior', async () => {
  const {readStoredGuideJourney} = await import('../apps/web/src/lib/legacy-journey.mjs');
  assert.deepEqual(readStoredGuideJourney({current:4,completed:[0,1,2,3,4]},6,'crown'),
    {current:3,completed:[0,1,2,4,5]});
  assert.deepEqual(readStoredGuideJourney({revision:2,current:3,completed:[0,1,2,4,5]},6,'crown'),
    {current:3,completed:[0,1,2,4,5]});
  assert.deepEqual(readStoredGuideJourney({current:2,completed:[0,1]},6,'crown'),{current:2,completed:[0,1]});
});
