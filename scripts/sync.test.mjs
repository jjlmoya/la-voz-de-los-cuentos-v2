import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeSnapshots } from '../apps/web/src/lib/sync.ts';
import { parseBackup } from '../apps/web/src/lib/backup.ts';

test('concurrent endings and repeated uploads keep one delivered bow and both endings', () => {
  const story = 'cuentos:libro:finalizador:cuento:la-cancion-de-nora:4';
  const bag = 'cuentos:inventario:v1';
  const snapshot = (route,state) => JSON.stringify({app:'cuentos',version:1,data:{
    'cuentos:perfil:v1':'{"name":"Ada"}',
    [story]:JSON.stringify({route,finished:true,givenItems:state === 'held' ? [] : ['bow']}),
    [bag]:JSON.stringify([{id:'bow',title:'Arco',state}]),
  }});
  const a = snapshot('arco','delivered'), b = snapshot('pizzicato','held');
  for (const [local,remote] of [[a,b],[b,a]]) {
    const result = mergeSnapshots(local,remote);
    const data = parseBackup(mergeSnapshots(result,remote));
    assert.deepEqual(JSON.parse(data[story]).routesSeen.sort(),['arco','pizzicato']);
    assert.deepEqual(JSON.parse(data[story]).givenItems,['bow']);
    assert.deepEqual(JSON.parse(data[bag]),[{id:'bow',title:'Arco',state:'delivered'}]);
  }
});
