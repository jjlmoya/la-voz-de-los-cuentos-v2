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
type Link = {reader:string; revision:number};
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
    const exists = readers.some(r => r.reader === saved.reader);
    if (exists) linked.set(saved.reader,id);
    button(local, (exists ? 'Guardar cambios de ' : 'Vincular a ') + (name || 'Invitado'), async () => {
      if (!exists) saved.revision = 0;
      link(id,saved);
      const snapshot = exportBackup(localStorage,id);
      const {revision} = await request('save',{...saved,snapshot});
      link(id,{reader:saved.reader,revision});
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
      link(id,{reader,revision});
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
