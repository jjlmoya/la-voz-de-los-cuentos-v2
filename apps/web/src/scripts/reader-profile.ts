import { progress } from '../lib/progress.ts';
import { hasDiscoveredSpecies } from './species-progress';
import { readerName } from './profile-identity';
import { listStartedStories, listStoryMissions, startStory, type StoryMissionDefinition } from '../lib/reader-missions';
import { wardrobe } from '../lib/wardrobe';

const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-profile-tab]')];
const compactJournal = matchMedia('(max-width: 700px)');
const notebookPage = document.querySelector<HTMLElement>('.profile-panels');
let notebookPageHeight = 0;
function preserveNotebookPageSize() {
  if (!notebookPage) return;
  notebookPageHeight = Math.max(notebookPageHeight, Math.ceil(notebookPage.getBoundingClientRect().height));
  notebookPage.style.setProperty('--profile-page-min-height', `${notebookPageHeight}px`);
}
function orientTabs() {
  document.querySelector('[role="tablist"]')?.setAttribute('aria-orientation', compactJournal.matches ? 'horizontal' : 'vertical');
}
orientTabs();
compactJournal.addEventListener('change', orientTabs);
let notebookResizeTimer = 0;
window.addEventListener('resize', () => {
  window.clearTimeout(notebookResizeTimer);
  notebookResizeTimer = window.setTimeout(() => {
    notebookPage?.style.removeProperty('--profile-page-min-height');
    notebookPageHeight = 0;
    requestAnimationFrame(preserveNotebookPageSize);
  }, 120);
});
document.fonts?.ready.then(preserveNotebookPageSize);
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
  if (pageNumber) pageNumber.textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][tabs.indexOf(selected)];
  preserveNotebookPageSize();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    history.replaceState(null, '', '#' + tab.dataset.profileTab);
    showTab(tab.dataset.profileTab!);
    if (compactJournal.matches && tab.dataset.profileTab === 'armario') {
      document.getElementById('profile-panel-armario')?.scrollIntoView({block:'start',behavior:'instant'});
    }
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
  try { const saved = JSON.parse(progress.getItem(key) ?? 'null'); return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : null; }
  catch { return null; }
}
const filters = document.querySelectorAll<HTMLButtonElement>('.mission-filters button[data-missions]');
let mode = 'all';
const expanded = new Map<string,boolean>();
for (const button of filters) button.onclick = () => {
  mode = button.dataset.missions!;
  renderMissions();
};

function renderMissions() {
  const list = document.querySelector<HTMLElement>('[data-mission-list]')!;
  const records = listStoryMissions();
  const prizes = new Map(wardrobe.filter(item=>item.condition==='mission').map(item=>[String(item.missionId),item] as const));
  const pending = records.filter(m=>m.status==='active');
  const earned = records.filter(m=>m.status==='completed' && prizes.has(m.id));
  const visible = mode==='active' ? pending : mode==='prizes' ? earned : records;
  document.querySelector<HTMLElement>('.mission-filters')!.hidden = !records.length;
  document.querySelector<HTMLElement>('[data-mission-empty]')!.hidden = !!records.length;
  filters.forEach((button,index)=>{
    button.setAttribute('aria-pressed',String(button.dataset.missions===mode));
    button.querySelector('b')!.textContent = String([records,pending,earned][index].length);
  });
  const covers = new Map(Array.from(document.querySelectorAll<HTMLElement>('[data-profile-story] [data-library-id]'),card=>
    [card.dataset.libraryId,card.querySelector<HTMLImageElement>('.story-card-image-link img')?.src] as const));
  const unfinished = new Set(pending.map(m=>m.storyId));
  const stories = listStartedStories().sort((a,b)=>Number(unfinished.has(b.storyId))-Number(unfinished.has(a.storyId)) || b.startedAt-a.startedAt);
  const star = document.querySelector<HTMLTemplateElement>('[data-mission-mark-template]')!.content;
  list.replaceChildren();
  if (!visible.length && records.length) list.textContent = mode==='active' ? '¡Todo hecho!' : 'Aún no tienes premios.';
  for (const story of stories) {
    const rows = visible.filter(m=>m.storyId===story.storyId);
    if (!rows.length) continue;
    const all = records.filter(m=>m.storyId===story.storyId);
    const done = all.filter(m=>m.status==='completed').length;
    const group = document.createElement('details');
    const key = mode + story.storyId;
    group.open = expanded.get(key) ?? (mode!=='all' || done<all.length || stories.length<=2);
    group.ontoggle = () => { if(group.isConnected) expanded.set(key,group.open); };
    const heading = document.createElement('summary');
    const cover = document.createElement('img');
    cover.alt = '';
    cover.src = covers.get(story.storyId) || '/armario/teatro.webp';
    const title = document.createElement('strong');
    title.textContent = story.title;
    const score = document.createElement('span');
    score.append(star.cloneNode(true),done+'/'+all.length);
    score.setAttribute('aria-label',done+' de '+all.length+' completadas');
    heading.append(cover,title,score);
    group.append(heading);
    for (const mission of rows.sort((a,b)=>a.status.localeCompare(b.status))) {
      const completed = mission.status==='completed';
      const reward = completed && prizes.get(mission.id);
      const row = document.createElement('details');
      row.className = 'mission-row';
      row.classList.toggle('earned',completed);
      const summary = document.createElement('summary');
      const stamp = document.createElement('span');
      stamp.append(star.cloneNode(true));
      stamp.setAttribute('role','img');
      stamp.setAttribute('aria-label',completed?'Completada':'Pendiente');
      summary.append(stamp,mission.title);
      row.append(summary);
      const link = document.createElement('a');
      link.href = story.href;
      link.textContent = 'Ir al cuento';
      if (reward) {
        const art = document.createElement('img');
        art.src = '/armario/'+reward.thumbnail+'.webp';
        art.alt = '';
        const name = document.createElement('strong');
        name.textContent = reward.title;
        link.className = 'mission-reward';
        link.href = '#armario';
        link.replaceChildren(art,'Has conseguido',name);
        link.setAttribute('aria-label','Has conseguido '+reward.title+'. Ver en el armario');
        link.onclick = event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          document.querySelector<HTMLButtonElement>('[data-profile-tab="armario"]')?.click();
          document.querySelector<HTMLButtonElement>(`[data-category="${reward.slot}"]`)?.click();
          document.querySelector<HTMLButtonElement>(`[data-wear="${reward.slot}"][data-piece="${reward.value}"]`)?.focus();
        };
        const prize = document.createElement('div');
        prize.className = 'mission-row earned';
        prize.append(stamp,link);
        group.append(prize);
      } else {
        const hint = document.createElement('p');
        hint.append(mission.description,' ',link);
        row.append(hint);
        group.append(row);
      }
    }
    list.append(group);
  }
}
const filter = document.querySelector<HTMLSelectElement>('[data-reading-filter]')!;
filter.addEventListener('change', refresh);
function refresh() {
  let matches = 0;
  let entries = 0;
  let started = 0;
  let finished = 0;
  for (const wrapper of document.querySelectorAll<HTMLElement>('[data-profile-story]')) {
    const card = wrapper.querySelector<HTMLElement>('[data-reading-key]')!;
    const saved = read(card.dataset.readingKey!);
    const hasReading = !!saved && (typeof saved.spreadId === 'string' || saved.finished === true || saved.saved === true);
    const hasStartedReading = !!saved && (typeof saved.spreadId === 'string' || saved.finished === true);
    const include = filter.value === 'all' || (filter.value === 'started' && hasStartedReading && !saved?.finished) ||
      (filter.value === 'finished' && saved?.finished) || (filter.value === 'saved' && saved?.saved);
    wrapper.hidden = !hasReading || !include;
    if (!wrapper.hidden) matches++;
    if (hasReading) entries++;
    if (hasStartedReading) started++;
    if (saved?.finished === true) finished++;
    const link = wrapper.querySelector<HTMLAnchorElement>('.story-open');
    if (link) {
      link.search = '';
      link.hash = !saved?.finished && typeof saved?.spreadId === 'string' ? 'lectura' : '';
    }
    if (link) link.textContent = saved?.finished ? 'Volver a leer' : typeof saved?.spreadId === 'string' ? 'Continuar' : 'Leer';
    if (hasStartedReading && card.dataset.libraryId && card.dataset.storyTitle) {
      const missions = JSON.parse(card.dataset.missions ?? '[]') as StoryMissionDefinition[];
      startStory({ storyId: card.dataset.libraryId, title: card.dataset.storyTitle, href: wrapper.querySelector<HTMLAnchorElement>('.story-open')?.pathname ?? '/cuentos/' }, missions, {
        deliveredItemIds: Array.isArray(saved.givenItems) ? saved.givenItems : [],
        storyFinished: saved.finished === true,
        wardrobeDropIds: wardrobe.filter(item=>item.condition==='mission' && progress.getItem('cuentos:armario:drop:'+item.dropId)==='1').map(item=>item.dropId),
      });
    }
  }
  document.querySelector<HTMLElement>('[data-profile-reading-empty]')!.hidden = entries > 0;
  const readingHeading = document.querySelector<HTMLElement>('[data-profile-reading-heading]')!;
  readingHeading.hidden = entries === 0;
  readingHeading.textContent = started > 0 ? 'Vuelve a tus cuentos' : 'Tus cuentos guardados';
  document.querySelector('[data-profile-finished]')!.textContent = String(finished);
  document.querySelector('[data-profile-reading-label]')!.textContent = finished === 1 ? 'cuento leído' : 'cuentos leídos';
  const filterEmpty = document.querySelector<HTMLElement>('[data-filter-empty]')!;
  filterEmpty.textContent = filter.value === 'started' ? 'No tienes cuentos en progreso.' : filter.value === 'finished' ? 'Aún no has terminado ningún cuento.' : filter.value === 'saved' ? 'Aún no has guardado cuentos como favoritos.' : 'No hay cuentos en esta sección.';
  filterEmpty.hidden = entries === 0 || matches > 0;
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
  renderMissions();
  preserveNotebookPageSize();
}
document.querySelector<HTMLFormElement>('[data-profile-form]')!.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector<HTMLInputElement>('#reader-name')!;
  const status = document.querySelector('[data-profile-name-status]')!;
  try {
    progress.setItem('cuentos:perfil:v1', JSON.stringify({ name: input.value.trim().slice(0, 32) }));
    status.textContent = '';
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
window.addEventListener('cuentos:inventory-changed', preserveNotebookPageSize);
window.addEventListener('cuentos:species-discovered', refresh);
window.addEventListener('cuentos:reading-progress', refresh);
window.addEventListener('cuentos:missions-changed', refresh);
