import { hasDiscoveredSpecies } from './species-progress';
import { readerName } from './profile-identity';

const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-profile-tab]')];
const compactJournal = matchMedia('(max-width: 700px)');
function orientTabs() {
  document.querySelector('[role="tablist"]')?.setAttribute('aria-orientation', compactJournal.matches ? 'horizontal' : 'vertical');
}
orientTabs();
compactJournal.addEventListener('change', orientTabs);
function showTab(id: string) {
  if (id === 'descubrimientos') id = 'bestiarios';
  const selected = tabs.find(tab => tab.dataset.profileTab === id) ?? tabs[0];
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  document.querySelectorAll<HTMLElement>('[data-profile-panel]').forEach(panel => { panel.hidden = panel.dataset.profilePanel !== selected.dataset.profileTab; });
  const pageNumber = document.querySelector('[data-journal-page-number]');
  if (pageNumber) pageNumber.textContent = ['I', 'II', 'III'][tabs.indexOf(selected)];
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    history.replaceState(null, '', '#' + tab.dataset.profileTab);
    showTab(tab.dataset.profileTab!);
  });
  tab.addEventListener('keydown', event => {
    const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1)! : tabs[(index + step + tabs.length) % tabs.length];
    next.click();
    next.focus();
  });
});
showTab(location.hash.slice(1));
window.addEventListener('hashchange', () => showTab(location.hash.slice(1)));

function read(key: string) {
  try { const saved = JSON.parse(localStorage.getItem(key) ?? 'null'); return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : null; }
  catch { return null; }
}
function refresh() {
  let started = 0;
  let finished = 0;
  for (const wrapper of document.querySelectorAll<HTMLElement>('[data-profile-story]')) {
    const card = wrapper.querySelector<HTMLElement>('[data-reading-key]')!;
    const saved = read(card.dataset.readingKey!);
    const hasReading = !!saved && (typeof saved.spreadId === 'string' || saved.finished === true || saved.saved === true);
    wrapper.hidden = !hasReading;
    if (hasReading) started++;
    if (saved?.finished === true) finished++;
    const link = wrapper.querySelector<HTMLElement>('.story-open');
    if (link) link.textContent = saved?.finished ? 'Volver a leer' : 'Continuar';
  }
  document.querySelector<HTMLElement>('[data-profile-reading-empty]')!.hidden = started > 0;
  document.querySelector<HTMLElement>('[data-profile-reading-heading]')!.hidden = started === 0;
  document.querySelector('[data-profile-finished]')!.textContent = String(finished);
  document.querySelector('[data-profile-reading-label]')!.textContent = finished === 1 ? 'cuento leído' : 'cuentos leídos';
  let completedBestiaries = 0;
  for (const collection of document.querySelectorAll<HTMLElement>('[data-saga-progress], [data-bestiary-progress]')) {
    const bestiary = collection.hasAttribute('data-bestiary-progress');
    const ids: string[] = JSON.parse(collection.dataset.bestiaryProgress ?? collection.dataset.sagaProgress ?? '[]');
    const complete = ids.filter(id => bestiary ? hasDiscoveredSpecies(id) : read(id)?.finished === true).length;
    const percent = ids.length ? Math.round(complete / ids.length * 100) : 0;
    collection.style.setProperty('--collection-progress', `${percent}%`);
    collection.dataset.complete = String(ids.length > 0 && complete === ids.length);
    collection.querySelector('[data-collection-percent]')!.textContent = ids.length ? `${percent} %` : '—';
    const countLabel = bestiary ? (ids.length === 1 ? 'especie encontrada' : 'especies encontradas') : (ids.length === 1 ? 'cuento leído' : 'cuentos leídos');
    collection.querySelector('[data-collection-count]')!.textContent = ids.length ? `${complete} de ${ids.length} ${countLabel}` : bestiary ? 'Todavía no hay especies' : 'Todavía no hay cuentos';
    const progress = collection.querySelector<HTMLProgressElement>('[data-collection-progress]')!;
    progress.value = complete;
    progress.setAttribute('aria-valuetext', `${complete} de ${ids.length}, ${percent} por ciento`);
    if (bestiary && ids.length > 0 && complete === ids.length) completedBestiaries++;
  }
  document.querySelector('[data-profile-bestiaries]')!.textContent = String(completedBestiaries);
  document.querySelector('[data-profile-bestiary-label]')!.textContent = completedBestiaries === 1 ? 'bestiario completo' : 'bestiarios completos';
  document.querySelectorAll<HTMLElement>('[data-journal-species]').forEach(specimen => { specimen.dataset.found = String(hasDiscoveredSpecies(specimen.dataset.journalSpecies!)); });
  const name = readerName();
  document.querySelector('[data-profile-name]')!.textContent = 'Tu aventura continúa aquí.';
  const input = document.querySelector<HTMLInputElement>('#reader-name')!;
  if (document.activeElement !== input) input.value = name;
}
document.querySelector<HTMLFormElement>('[data-profile-form]')!.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector<HTMLInputElement>('#reader-name')!;
  const status = document.querySelector('[data-profile-name-status]')!;
  try {
    localStorage.setItem('cuentos:perfil:v1', JSON.stringify({ name: input.value.trim().slice(0, 32) }));
    status.textContent = 'Nombre guardado.';
    window.dispatchEvent(new CustomEvent('cuentos:profile-changed'));
    refresh();
    const editor = document.querySelector<HTMLDetailsElement>('.profile-name-editor')!;
    editor.open = false;
    editor.querySelector('summary')?.focus();
    document.querySelector('[data-profile-status]')!.textContent = 'Nombre guardado.';
  } catch { status.textContent = 'No se ha podido guardar el nombre en este dispositivo.'; }
});
refresh();
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', refresh);
window.addEventListener('cuentos:species-discovered', refresh);
window.addEventListener('cuentos:reading-progress', refresh);
