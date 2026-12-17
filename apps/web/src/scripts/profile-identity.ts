import { progress } from '../lib/progress.ts';
export function readerName() {
  try {
    const profile = JSON.parse(progress.getItem('cuentos:perfil:v1') ?? 'null');
    return typeof profile?.name === 'string' ? profile.name.trim().slice(0, 32) : '';
  } catch { return ''; }
}

function refreshIdentity() {
  const name = readerName();
  document.querySelectorAll('[data-reader-name]').forEach(label => { label.textContent = name || 'Mi perfil'; });
  document.querySelectorAll('[data-reader-profile-trigger]').forEach(link => { link.setAttribute('aria-label', name ? `Perfil de ${name}` : 'Mi perfil'); });
  document.querySelectorAll('[data-reader-profile-link]').forEach(label => { label.textContent = name ? `Ver el perfil de ${name}` : 'Ver mi perfil'; });
  const editLabel = document.querySelector('[data-profile-edit-label]');
  if (editLabel) editLabel.textContent = name ? 'Cambiar mi nombre' : 'Elegir mi nombre';
  if (document.querySelector('[data-reader-page-title]')) document.title = `${name || 'Mi perfil'} · La Voz de los Cuentos`;
}
refreshIdentity();
window.addEventListener('pageshow', refreshIdentity);
window.addEventListener('storage', refreshIdentity);
window.addEventListener('cuentos:profile-changed', refreshIdentity);
import { portraits } from './cork';
portraits();
window.addEventListener('pageshow', portraits);
window.addEventListener('storage', portraits);
window.addEventListener('cuentos:profile-changed', portraits);
