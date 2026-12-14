import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/family.js';

test('family isolation, retries, revocation and deletion', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('migrations/0001_families.sql','utf8'));
  const env = {FAMILY_DB:{prepare(sql) {
    const stmt = db.prepare(sql);
    return {bind(...args) {return {
      first: () => stmt.get(...args), run: () => stmt.run(...args), all: () => ({results:stmt.all(...args)}),
    };}};
  }}};
  const call = async (action, cookie='', params={}, status=200) => {
    const request = new Request('https://example.org/api/family',{method:'POST',
      headers:{Origin:'https://example.org','Content-Type':'application/json',Cookie:cookie},
      body:JSON.stringify({action,...params})});
    const response = await onRequestPost({request,env});
    assert.equal(response.status,status,action);
    return {...await response.json(),cookie:response.headers.get('Set-Cookie')?.split(';')[0]};
  };
  const a = await call('create'), b = await call('create');
  const snapshot = JSON.stringify({app:'cuentos',version:1,data:{'cuentos:perfil:v1':'{"name":"Ada"}'}});
  const save = {snapshot,reader:'guest',revision:0};
  await call('save',a.cookie,save);
  await call('save',a.cookie,save);
  assert.deepEqual((await call('list',a.cookie)).readers,[{reader:'guest',revision:1,name:'Ada'}]);
  await call('read',b.cookie,save,404);
  await call('unlink',b.cookie,save);
  await call('save',a.cookie,{...save,snapshot:snapshot.replace('Ada','Max')},409);
  const c = await call('recover','',{code:a.recovery});
  await call('list',a.cookie,{},401);
  await call('login','',{code:a.access},401);
  await call('recover','',{code:a.recovery},401);
  assert.equal((await call('read',c.cookie,save)).snapshot,snapshot);
  await call('unlink',c.cookie,save);
  await call('read',c.cookie,save,404);
  await call('logout',c.cookie);
  await call('list',c.cookie,{},401);
  const d = await call('login','',{code:c.access});
  await call('save',d.cookie,save);
  await call('delete',d.cookie);
  await call('login','',{code:c.access},401);
  assert.equal(db.prepare('SELECT count(*) n FROM adventures').get().n,0);
  db.close();
});
