import { test } from 'node:test';
import assert from 'node:assert/strict';
import { knownMemories, remember } from '../apps/web/src/lib/memories.ts';

test('diary dates only observed endings and preserves both routes', () => {
  const endings = ['13-la-ultima-nota','fiesta-sin-arco'];
  const memories = knownMemories({finished:true,spreadId:endings[0]},endings);
  assert.deepEqual(memories,{'end:13-la-ultima-nota':null});
  remember(memories,'end:fiesta-sin-arco',123);
  remember(memories,'end:fiesta-sin-arco',456);
  assert.deepEqual(memories,{'end:13-la-ultima-nota':null,'end:fiesta-sin-arco':123});
  assert.deepEqual(knownMemories({finished:true},endings),{finished:null});
});
