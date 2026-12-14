import { mergeSnapshots } from '../lib/sync.ts';
import { profiles } from '../lib/progress.ts';
import { exportBackup, restore } from '../lib/backup.ts';

const element = (id: string) => document.getElementById(id)!;
const state = element('cloud-state');
const codes = element('adult-keys');
const input = element('adult-code') as HTMLInputElement;
const panel = element('family-session');
let account = '';
let busy = false;

function signOut() {
  codes.textContent = '';
  panel.hidden = true;
  account = '';
  element('family-login').hidden = false;
}

async function request(action: string, data: Record<string, unknown> = {}) {
  const response = await fetch('/api/family', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action,...data, account}),
  });
  if (response.status === 401) {
    signOut();
    throw new Error('Código incorrecto o sesión caducada.');
  }
  if (response.status === 409) throw new Error('Hay cambios en otro dispositivo. Se mantienen ambas copias.');
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json'))
    throw new Error('Servicio no disponible. Puedes seguir leyendo en este dispositivo.');
  return response.json();
}

function task(action: () => Promise<void>) {
  if (busy) return;
  busy = true;
  state.textContent = 'Conectando…';
  action().catch(error => {
    state.textContent = 'No se pudo guardar. ' + (error instanceof TypeError ? 'Comprueba la conexión.' : error.message);
  }).finally(() => { busy = false; });
}

function button(parent: HTMLElement, label: string, action: () => Promise<void>) {
  const control = document.createElement('button');
  control.textContent = label;
  control.onclick = () => task(action);
  parent.append(control);
}

type Remote = {reader:string; name:string; revision:number};
type Link = {reader:string; revision:number; fingerprint?:string; failed?:boolean};
async function fingerprint(snapshot:string) {
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(snapshot));
  return [...new Uint8Array(digest)].join('.');
}
async function synchronize(id:string, saved:Link) {
  const original = exportBackup(localStorage,id);
  const changed = await fingerprint(original) !== saved.fingerprint;
  let revision = saved.revision;
  let snapshot = original;
  if (revision) {
    const remote = await request('read',{reader:saved.reader});
    if (remote.revision !== revision) {
      snapshot = changed ? mergeSnapshots(original,remote.snapshot) : remote.snapshot;
      revision = remote.revision;
    }
  }
  if (changed || !revision) {
    const result = await request('save',{reader:saved.reader,revision,snapshot});
    revision = result.revision;
  }
  if (snapshot !== original) {
    if (exportBackup(localStorage,id) !== original) throw new Error('La lectura ha cambiado. Vuelve a sincronizar.');
    restore(localStorage,snapshot,id,false);
    window.dispatchEvent(new Event('cuentos:profile-changed'));
    window.dispatchEvent(new Event('cuentos:reading-progress'));
    window.dispatchEvent(new Event('cuentos:inventory-changed'));
  }
  const canonical = snapshot === original ? original : exportBackup(localStorage,id);
  link(id,{reader:saved.reader,revision,fingerprint:await fingerprint(canonical)});
}
const linkKey = (id:string) => 'family:' + account + ':' + id;
function link(id:string, value:Link) {
  localStorage.setItem(linkKey(id),JSON.stringify(value));
}

async function render(message = 'Sesión iniciada.') {
  const result = await request('list');
  account = result.id;
  const readers:Remote[] = result.readers;
  panel.hidden = false;
  element('family-login').hidden = true;
  const local = element('family-local');
  const remote = element('family-remote');
  local.replaceChildren();
  remote.replaceChildren();
  const linked = new Map<string,string>();
  for (const {id,name} of profiles(localStorage)) {
    const saved:Link = JSON.parse(localStorage.getItem(linkKey(id)) ?? 'null') ??
      {reader:crypto.randomUUID(),revision:0};
    const found = readers.find(r => r.reader === saved.reader);
    if (found) linked.set(saved.reader,id);
    let status = 'Vincular';
    if (found) {
      const current = await fingerprint(exportBackup(localStorage,id));
      status = saved.failed ? 'Fallido · Reintentar' :
        found.revision !== saved.revision || saved.fingerprint !== current ? 'Pendiente · Sincronizar' : 'Guardado · Comprobar';
    }
    button(local, status + ' · ' + (name || 'Invitado'), async () => {
      if (!found) saved.revision = 0;
      link(id,saved);
      try {
        await synchronize(id,saved);
      } catch (error) {
        saved.failed = true;
        link(id,saved);
        throw error;
      }
      await render('Guardado en la cuenta y en el dispositivo.');
    });
  }
  for (const {reader,name} of readers) {
    const row = document.createElement('div');
    row.textContent = name || 'Invitado';
    remote.append(row);
    if (!linked.has(reader)) button(row,'Traer al dispositivo',async () => {
      const {snapshot,revision} = await request('read',{reader});
      const id = restore(localStorage,snapshot);
      link(id,{reader,revision,fingerprint:await fingerprint(exportBackup(localStorage,id))});
      location.reload();
    });
    button(row,'Desvincular',async () => {
      if (!confirm('¿Borrar la aventura del servidor? Se conservan las copias locales.')) return render();
      await request('unlink',{reader});
      const id = linked.get(reader);
      if (id) localStorage.removeItem(linkKey(id));
      await render('Copia del servidor eliminada.');
    });
  }
  state.textContent = message;
}

document.querySelectorAll<HTMLElement>('[data-cloud]').forEach(control => {
  control.onclick = () => task(async () => {
    const action = control.dataset.cloud!;
    if (action === 'hide') { codes.textContent = ''; state.textContent = ''; return; }
    if (action === 'list') return render();
    if (action === 'recover' && !confirm('Los códigos y sesiones anteriores dejarán de funcionar. ¿Generar dos códigos nuevos?')) {
      state.textContent = ''; return;
    }
    if (action === 'delete' && !confirm('Se eliminarán definitivamente la cuenta y todas las aventuras del servidor. Se conservan las copias locales. ¿Continuar?')) return render();
    const code = input.value.trim();
    input.value = '';
    const result = await request(action,{code});
    if (action === 'logout' || action === 'delete') {
      signOut();
      state.textContent = action === 'logout' ? 'Sesión cerrada.' : 'Cuenta eliminada.';
      return;
    }
    if (result.access) {
      panel.hidden = false;
      codes.textContent = 'Acceso · ' + result.access + '\nRecuperación · ' + result.recovery;
    }
    await render();
  });
});
window.addEventListener('pagehide',signOut);
