import { progress } from '../lib/progress.ts';
import { hasDiscoveredSpecies } from './species-progress';
import { readerName } from './profile-identity';
import { listStartedStories, listStoryMissions, startStory, type StoryMissionDefinition } from '../lib/reader-missions';
import { wardrobe } from '../lib/wardrobe';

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
  if (pageNumber) pageNumber.textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][tabs.indexOf(selected)];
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
function renderMissions() {
  const list = document.querySelector<HTMLElement>('[data-mission-list]');
  const empty = document.querySelector<HTMLElement>('[data-mission-empty]');
  if (!list || !empty) return;
  const records = listStoryMissions();
  const stories = listStartedStories().sort((a, b) => b.startedAt - a.startedAt);
  const missionMarkTemplate = document.querySelector<HTMLTemplateElement>('[data-mission-mark-template]');
  list.replaceChildren();
  for (const story of stories) {
    const group = document.createElement('section');
    group.className = 'mission-story-group';
    const heading = document.createElement('header');
    heading.className = 'mission-story-heading';
    const title = document.createElement('h3');
    title.textContent = story.title;
    const link = document.createElement('a');
    link.className = 'mission-entry-link';
    link.href = story.href;
    link.textContent = 'Ir al cuento';
    heading.append(title, link);
    group.append(heading);
    const storyMissions = records.filter(mission => mission.storyId === story.storyId).sort((a, b) => b.startedAt - a.startedAt);
    if (storyMissions.length) {
      const objectives = document.createElement('div');
      objectives.className = 'mission-story-objectives';
      for (const mission of storyMissions) {
        const entry = document.createElement('article');
        entry.className = 'mission-entry' + (mission.status === 'completed' ? ' is-complete' : '');
        const mark = document.createElement('span');
        mark.className = 'mission-entry-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.dataset.completed = String(mission.status === 'completed');
        const markIcon = missionMarkTemplate?.content.firstElementChild?.cloneNode(true);
        if (markIcon) mark.append(markIcon);
        const copy = document.createElement('div');
        copy.className = 'mission-entry-copy';
        const status = document.createElement('span');
        status.className = 'mission-entry-status';
        status.textContent = mission.status === 'completed' ? 'Completada' : 'En marcha';
        status.setAttribute('role', 'status');
        const missionTitle = document.createElement('h4');
        missionTitle.textContent = mission.title;
        const description = document.createElement('p');
        description.textContent = mission.description;
        copy.append(status, missionTitle, description);
        entry.append(mark, copy);
        objectives.append(entry);
      }
      group.append(objectives);
    } else {
      const note = document.createElement('p');
      note.className = 'mission-story-note';
      note.textContent = 'Este cuento todavía no tiene misiones asociadas.';
      group.append(note);
    }
    list.append(group);
  }
  list.hidden = stories.length === 0;
  empty.hidden = stories.length > 0;
}
const filter = document.querySelector<HTMLSelectElement>('[data-reading-filter]')!;
filter.addEventListener('change', refresh);
function refresh() {
  let matches = 0;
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
    if (hasReading) started++;
    if (saved?.finished === true) finished++;
    const link = wrapper.querySelector<HTMLAnchorElement>('.story-open');
    if (link) link.search = !saved?.finished && typeof saved?.spreadId === 'string' ? '?hoja=' + encodeURIComponent(saved.spreadId) : '';
    if (link) link.textContent = saved?.finished ? 'Volver a leer' : 'Continuar';
    if (hasStartedReading && card.dataset.libraryId && card.dataset.storyTitle) {
      const missions = JSON.parse(card.dataset.missions ?? '[]') as StoryMissionDefinition[];
      startStory({ storyId: card.dataset.libraryId, title: card.dataset.storyTitle, href: wrapper.querySelector<HTMLAnchorElement>('.story-open')?.pathname ?? '/cuentos/' }, missions, {
        deliveredItemIds: Array.isArray(saved.givenItems) ? saved.givenItems : [],
        storyFinished: saved.finished === true,
        wardrobeDropIds: wardrobe.filter(item=>item.condition==='mission' && progress.getItem('cuentos:armario:drop:'+item.dropId)==='1').map(item=>item.dropId),
      });
    }
  }
  document.querySelector<HTMLElement>('[data-profile-reading-empty]')!.hidden = started > 0;
  document.querySelector<HTMLElement>('[data-profile-reading-heading]')!.hidden = started === 0;
  document.querySelector('[data-profile-finished]')!.textContent = String(finished);
  document.querySelector('[data-profile-reading-label]')!.textContent = finished === 1 ? 'cuento leído' : 'cuentos leídos';
  document.querySelector<HTMLElement>('[data-filter-empty]')!.hidden = !started || matches > 0;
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
}
document.querySelector<HTMLFormElement>('[data-profile-form]')!.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector<HTMLInputElement>('#reader-name')!;
  const status = document.querySelector('[data-profile-name-status]')!;
  try {
    progress.setItem('cuentos:perfil:v1', JSON.stringify({ name: input.value.trim().slice(0, 32) }));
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
window.addEventListener('cuentos:missions-changed', refresh);
