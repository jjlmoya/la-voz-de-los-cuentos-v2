import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rewards, wardrobe } from '../apps/web/src/lib/wardrobe.ts';

test('existing discoveries unlock exactly one wearable per milestone', () => {
  const values = new Map();
  const storage = { getItem:key => values.get(key) };
  assert.deepEqual(rewards(storage),[]);
  for (const [i,value] of ['{"finished":true}','1','complete'].entries()) {
    values.set(wardrobe[i].key,value);
    assert.deepEqual(rewards(storage),wardrobe.slice(0,i+1));
  }
  assert.equal(new Set(rewards(storage).map(item => item.value)).size,3);
});
