import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrate, profileStore } from '../apps/web/src/lib/progress.ts';

export function memory() {
  const values = new Map();
  return {
    get length() { return values.size; },
    key: i => [...values.keys()][i],
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

test('empty device starts without achievements', () => {
  const db = memory();
  migrate(db);
  assert.deepEqual(profileStore(db, 'guest').entries(), []);
});

test('migration preserves raw backup and never replays removed or changed records', () => {
  const db = memory();
  const first = profileStore(db, 'guest');
  db.setItem('cuentos:misiones:v2', '[1]');
  db.setItem('cuentos:perfil:v1', '{');
  db.setItem('token', 'secret');
  migrate(db);
  assert.equal(first.getItem('cuentos:perfil:v1'), '{');
  assert.equal(first.getItem('cuentos:misiones:v2'), '[1]');
  first.setItem('cuentos:misiones:v2', '[1,2]');
  first.removeItem('cuentos:perfil:v1');
  migrate(db);
  assert.deepEqual(first.entries(), [['cuentos:misiones:v2', '[1,2]']]);
  assert.equal(db.getItem('cuentos:misiones:v2'), '[1]');
});

test('reader data stays isolated after reopening storage', () => {
  const db = memory();
  for (const key of ['libro:a:v1', 'inventario:v1', 'a:game:v1:save', 'preferencias']) {
    profileStore(db, 'ana').setItem('cuentos:' + key, 'a');
    assert.equal(profileStore(db, 'leo').getItem('cuentos:' + key), null);
    profileStore(db, 'leo').setItem('cuentos:' + key, 'b');
    assert.equal(profileStore(db, 'ana').getItem('cuentos:' + key), 'a');
  }
});

import { profiles, activate, createReader, activeKey, identity } from '../apps/web/src/lib/progress.ts';
test('naming the guest retains its adventure across reader changes', () => {
  const db = memory();
  const guest = profileStore(db, 'guest');
  guest.setItem('cuentos:libro:a:v1', '{}');
  guest.setItem(identity, JSON.stringify({name:'Luz'}));
  const other = createReader(db, 'Sol');
  activate(db, other);
  assert.equal(profileStore(db, db.getItem(activeKey)).getItem('cuentos:libro:a:v1'), null);
  activate(db, 'guest');
  assert.equal(profileStore(db, db.getItem(activeKey)).getItem('cuentos:libro:a:v1'), '{}');
  assert.deepEqual(profiles(db).map(p => p.name), ['Luz','Sol']);
  assert.throws(() => activate(db, 'missing'));
});

import { exportBackup, restore } from '../apps/web/src/lib/backup.ts';
test('portable backup omits unrelated credentials and restores as new or replaces', () => {
  const db = memory(), device = memory();
  const guest = profileStore(db,'guest');
  guest.setItem('cuentos:libro:nora:v1','{"route":"arco"}');
  guest.setItem('token','secret');
  const text = exportBackup(db,'guest');
  assert.ok(!text.includes('secret'));
  const id = restore(device,text);
  assert.deepEqual(JSON.parse(exportBackup(device,id)),JSON.parse(text));
  profileStore(device,id).setItem('cuentos:especie:pez','1');
  restore(device,text,id);
  assert.equal(profileStore(device,id).getItem('cuentos:especie:pez'),null);
});
test('failed imports leave the current reader intact', () => {
  const db = memory();
  const text = exportBackup(db,'guest');
  const target = profileStore(db,'guest');
  target.setItem(identity,'{"name":"Ada"}');
  for (const bad of ['{', text.replace('"version":1','"version":2'),text.replace('perfil','token')]) {
    assert.throws(() => restore(db,bad,'guest'));
    assert.equal(target.getItem(identity),'{"name":"Ada"}');
  }
});
test('catalog IDs with saga and kind survive export, unrelated namespaces stay private', () => {
  const db = memory();
  const guest = profileStore(db,'guest');
  const keys = ['libro:finalizador:cuento:la-cancion-de-nora:4','album:finalizador:personaje:nora:1','finalizador:cuento:la-cancion-de-nora:finalizador:juego:nora-violin:v1'];
  for (const key of keys) guest.setItem('cuentos:' + key,key.startsWith('album') ? '[]' : '{}');
  guest.setItem('cuentos:cuenta:token:v1','"secret"');
  const text = exportBackup(db,'guest');
  assert.ok(!text.includes('secret'));
  const restored = profileStore(db,restore(db,text));
  for (const key of keys) assert.equal(restored.getItem('cuentos:' + key),guest.getItem('cuentos:' + key));
});

test('backup preserves graph choices and deliveries independently of earlier route format', () => {
  const db = memory();
  const key = 'cuentos:libro:qa:cuento:grafo:1';
  const state = {choices:{first:'tool',second:'together'},givenItems:['pala'],pathSpreadIds:['start','tool','second','together'],spreadId:'together'};
  profileStore(db,'guest').setItem(key,JSON.stringify(state));
  const backup = exportBackup(db,'guest');
  const device = memory();
  const restored = restore(device,backup);
  assert.deepEqual(JSON.parse(profileStore(device,restored).getItem(key)),state);
});
