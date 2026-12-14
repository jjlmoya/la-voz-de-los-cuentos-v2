import { parseBackup } from '../../apps/web/src/lib/backup.ts';

const digest = async value => {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');
};
const secret = () => crypto.randomUUID() + crypto.randomUUID();
const cookie = '__Host-family';
const reply = (data, status = 200, token) => {
  const headers = new Headers({'Cache-Control':'no-store'});
  if (token !== undefined) headers.set('Set-Cookie',
    cookie + '=' + token + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' + (token ? 3600 : 0));
  return Response.json(data, {status, headers});
};

export async function onRequestPost({request, env}) {
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      request.headers.get('Content-Type') !== 'application/json') return reply({},403);
  const db = env.FAMILY_DB;
  if (!db) return reply({},503);
  const query = (sql,...args) => db.prepare(sql).bind(...args);
  const text = await request.text();
  if (text.length > 900000) return reply({},413);
  let input;
  try { input = JSON.parse(text); } catch { return reply({},400); }
  if (!input || typeof input !== 'object') return reply({},400);
  const {action, code, reader, snapshot, revision} = input;
  const now = Date.now();
  if (['create','login','recover'].includes(action)) {
    const access = secret(), recovery = secret();
    let family;
    if (action === 'create') {
      family = await query('INSERT INTO families(id,access_hash,recovery_hash) VALUES(?,?,?) RETURNING id,generation',
        crypto.randomUUID(),await digest(access),await digest(recovery)).first();
    } else {
      if (typeof code !== 'string' || code.length !== 72) return reply({},401);
      family = action === 'recover'
        ? await query('UPDATE families SET access_hash=?,recovery_hash=?,generation=generation+1 WHERE recovery_hash=? RETURNING id,generation',
          await digest(access),await digest(recovery),await digest(code)).first()
        : await query('SELECT id,generation FROM families WHERE access_hash=?',await digest(code)).first();
    }
    if (!family) return reply({},401);
    const token = secret();
    await query('DELETE FROM sessions WHERE expires<=?',now).run();
    await query('INSERT INTO sessions VALUES(?,?,?,?)',await digest(token),family.id,family.generation,now+3600000).run();
    return reply(action === 'login' ? {} : {access,recovery},200,token);
  }
  const token = request.headers.get('Cookie')?.split(/;\s*/).find(pair => pair.startsWith(cookie+'='))?.slice(cookie.length+1);
  if (!token) return reply({},401);
  const hash = await digest(token);
  const account = await query('SELECT f.id FROM families f JOIN sessions s ON s.family=f.id AND s.generation=f.generation WHERE s.hash=? AND s.expires>?',hash,now).first();
  if (!account) return reply({},401);
  const id = account.id;
  if (input.account && input.account !== id) return reply({},401);
  if (action === 'logout' || action === 'delete') {
    if (action === 'delete') await query('DELETE FROM families WHERE id=?',id).run();
    else await query('DELETE FROM sessions WHERE hash=?',hash).run();
    return reply({},200,'');
  }
  if (action === 'list') {
    const {results} = await query('SELECT reader,revision,json_extract(json_extract(snapshot, ?), ?) AS name FROM adventures WHERE family=?',
      '$.data."cuentos:perfil:v1"','$.name',id).all();
    return reply({id,readers:results});
  }
  if (typeof reader !== 'string' || !/^[a-z0-9-]{1,64}$/.test(reader)) return reply({},400);
  if (action === 'unlink') {
    await query('DELETE FROM adventures WHERE family=? AND reader=?',id,reader).run();
    return reply({});
  }
  const current = () => query('SELECT revision,snapshot FROM adventures WHERE family=? AND reader=?',id,reader).first();
  if (action === 'read') {
    const row = await current();
    return row ? reply(row) : reply({},404);
  }
  if (action !== 'save' || !Number.isSafeInteger(revision) || revision < 0 || typeof snapshot !== 'string') return reply({},400);
  try { parseBackup(snapshot); } catch { return reply({},400); }
  const row = revision === 0
    ? await query('INSERT OR IGNORE INTO adventures VALUES(?,?,1,?) RETURNING revision',id,reader,snapshot).first()
    : await query('UPDATE adventures SET snapshot=?,revision=revision+1 WHERE family=? AND reader=? AND revision=? RETURNING revision',snapshot,id,reader,revision).first();
  if (row) return reply(row);
  const latest = await current();
  if (latest?.snapshot === snapshot) return reply({revision:latest.revision});
  return reply(latest ?? {},409);
}
