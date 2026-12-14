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
