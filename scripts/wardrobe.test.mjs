import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rewards, storyWardrobeMissions, wardrobe } from '../apps/web/src/lib/wardrobe.ts';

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

test('story garments unlock only when their matching mission is completed', () => {
  const values = new Map();
  const storage = { getItem:key => values.get(key) };
  const missionKey = 'cuentos:misiones:v2';
  const garments = wardrobe.filter(item => item.condition === 'mission');
  assert.equal(garments.length,2);
  assert.deepEqual(rewards(storage),[]);
  values.set('cuentos:armario:drop:'+garments[0].dropId,'1');
  assert.deepEqual(rewards(storage),[garments[0]]);
  values.clear();
  values.set(missionKey,JSON.stringify(garments.map(item=>({id:item.missionId,status:'active'}))));
  assert.deepEqual(rewards(storage),[]);
  values.set(missionKey,JSON.stringify([{id:garments[0].missionId,status:'completed'},{id:garments[1].missionId,status:'active'}]));
  assert.deepEqual(rewards(storage),[garments[0]]);
  values.set(missionKey,JSON.stringify(garments.map(item=>({id:item.missionId,status:'completed'}))));
  assert.deepEqual(rewards(storage),garments);
});

test('each story exposes its wardrobe reward as a second, canonically identified mission', () => {
  const nora = storyWardrobeMissions('finalizador:cuento:la-cancion-de-nora');
  const king = storyWardrobeMissions('finalizador:cuento:los-pantalones-del-rey');
  assert.equal(nora.length,1);
  assert.equal(king.length,1);
  assert.equal(nora[0].id,'finalizador:cuento:la-cancion-de-nora:hallar-violin');
  assert.equal(king[0].id,'finalizador:cuento:los-pantalones-del-rey:hallar-calzones');
  assert.equal(king[0].completion.dropId,'rey-calzones');
});
