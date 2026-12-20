import { knownMemories, remember, type Memories } from '../lib/memories.ts';
import { progress } from '../lib/progress.ts';
import { storyPath, initialStorySpread } from '@cuentos/content/adventure';
import { bindStoryAdventure, type AdventureState, type StoryAdventure } from './story-adventure';
import { setStoryMissionComplete, startStory, type StoryMissionDefinition } from '../lib/reader-missions';
import { wardrobe } from '../lib/wardrobe';
type SavedReading = AdventureState & { routesSeen?:string[]; memories?: Memories; saved?: boolean; finished?: boolean; readThrough?: boolean; spreadId?: string; furthestSpread?: number };
const query = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends HTMLElement>(selector: string) => Array.from(document.querySelectorAll<T>(selector));
function readStorage<T>(key: string, fallback: T): T {
  try { const result = JSON.parse(progress.getItem(key) ?? 'null'); return result && typeof result === 'object' && !Array.isArray(result) ? result : fallback; }
  catch { return fallback; }
}
function writeStorage(key: string, value: unknown) {
  try { progress.setItem(key, JSON.stringify(value)); } catch {}
}
function notifyReadingProgress() {
  window.dispatchEvent(new CustomEvent('cuentos:reading-progress'));
}
function saveFontPreference(fontSize: number) {
  const latest = readStorage<{ theme?: string; font?: number }>('cuentos:preferencias', {});
  writeStorage('cuentos:preferencias', { ...latest, font: fontSize });
}
const storageKey = 'cuentos:libro:' + document.body.dataset.storyId + ':' + document.body.dataset.storyVersion;
const saved = readStorage<SavedReading>(storageKey, {});
const preferences = readStorage<{ theme?: string; font?: number }>('cuentos:preferencias', {});
const night = query<HTMLInputElement>('[data-night]');
const media = new Map<HTMLMediaElement,boolean>();
function silence(element:HTMLMediaElement) {
  if (!media.has(element)) media.set(element,element.muted);
  element.muted = true;
}
function applyNight() {
  document.documentElement.toggleAttribute('data-night',night.checked);
  if (night.checked) all<HTMLMediaElement>('audio,video').forEach(silence);
  else {
    media.forEach((muted,element) => { element.muted = muted; });
    media.clear();
  }
}
night.checked = readStorage<{night?:boolean}>('cuentos:preferencias',{}).night === true;
applyNight();
document.addEventListener('play',event => {
  if (night.checked && event.target instanceof HTMLMediaElement) silence(event.target);
},true);
night.onchange = () => {
  applyNight();
  const latest = readStorage<{pendingAwards?:string[]}>('cuentos:preferencias',{});
  if (!night.checked && Array.isArray(latest.pendingAwards) && latest.pendingAwards.length) {
    const message = latest.pendingAwards.join(' ');
    settings.addEventListener('close',() => toast(message),{once:true});
    delete latest.pendingAwards;
  }
  writeStorage('cuentos:preferencias',{...latest,night:night.checked});
};
function announceEnding() {
  const title = book.dataset.storyTitle!;
  const latest = readStorage<{pendingAwards?:string[]}>('cuentos:preferencias',{});
  const pendingAwards = [...new Set([...(latest.pendingAwards ?? []),'¡Has terminado ' + title + '!'])];
  writeStorage('cuentos:preferencias',{...latest,pendingAwards});
}
const allSpreads = all<HTMLElement>('[data-spread]');
const book = query('[data-book]');
all('[data-print-story]').forEach(button => button.addEventListener('click', () => window.print()));
const adventure: StoryAdventure | undefined = book.dataset.adventure ? JSON.parse(book.dataset.adventure) : undefined;
const startMarker = query<HTMLElement>('[data-marker="start"]');
const forkMarker = document.querySelector<HTMLElement>('[data-marker="fork"]');
const markerNav = query<HTMLElement>('[data-book-markers]');
const storyMissions: StoryMissionDefinition[] = book.dataset.missions ? JSON.parse(book.dataset.missions) : [];
const memories = saved.memories = knownMemories(saved, adventure?.routes.map(route => route.ending) ?? []);
function recordMemory(key:string) {
  remember(memories,key,Date.now());
  writeStorage(storageKey,saved);
  notifyReadingProgress();
}
window.addEventListener('cuentos:species-discovered', event => {
  recordMemory('species:' + (event as CustomEvent).detail.id);
});
const pages = allSpreads.map(element => ({ id: element.dataset.spreadId!, route: element.dataset.storyRoute, element }));
let spreads: HTMLElement[] = [];
let current = 0;
function refreshPath() {
  const activeId = spreads[current]?.dataset.spreadId;
  spreads = storyPath(pages, adventure, saved).map(page => page.element);
  current = Math.max(0, spreads.findIndex(page => page.dataset.spreadId === activeId));
  allSpreads.forEach(page => { if (!spreads.includes(page)) { page.hidden = true; delete page.dataset.active; } });
  spreads.forEach((page, index) => {
    page.setAttribute('aria-label', `Páginas ${index * 2 + 1} y ${index * 2 + 2}`);
    page.querySelectorAll<HTMLElement>('.printed-page-number').forEach((number, side) => {
      number.textContent = String(index * 2 + side + 1);
      number.setAttribute('aria-label', `Página ${number.textContent}`);
    });
  });
}
function persistReading() {
  const spreadId = spreads[current].dataset.spreadId!;
  const wardrobeDropIds = wardrobe.flatMap(item => item.condition === 'mission' && progress.getItem('cuentos:armario:drop:'+item.dropId)==='1' ? [item.dropId] : []);
  startStory({ storyId: book.dataset.storyId!, title: book.dataset.storyTitle ?? 'Cuento', href: location.pathname }, storyMissions, { deliveredItemIds: saved.givenItems ?? [], storyFinished: saved.finished === true, wardrobeDropIds });
  remember(memories,'arrival',Date.now());
  const ending = adventure?.routes.find(route => route.ending === spreadId);
  if (ending) {
    remember(memories,'end:' + spreadId,Date.now());
    saved.routesSeen = [...new Set([...(Array.isArray(saved.routesSeen) ? saved.routesSeen : []),ending.id])];
  }
  saved.spreadId = spreadId;
  saved.furthestSpread = Math.max(saved.furthestSpread ?? 0, current);
  saved.pathSpreadIds = spreads.map(page => page.dataset.spreadId!);
  writeStorage(storageKey, saved);
  syncMarkers();
  notifyReadingProgress();
}
function syncMarkers() {
  const startSeen = (saved.furthestSpread ?? 0) > 0 || (!!saved.spreadId && saved.spreadId !== allSpreads[0]?.dataset.spreadId);
  const forkIndex = adventure ? spreads.findIndex(spread => spread.dataset.spreadId === (adventure.fork?.spread ?? forkMarker?.dataset.markerTarget)) : -1;
  const forkSeen = !!forkMarker && forkIndex >= 0 && (saved.furthestSpread ?? -1) >= forkIndex;
  startMarker.toggleAttribute('data-visible', startSeen);
  if (forkMarker) forkMarker.toggleAttribute('data-visible', forkSeen);
  const markersVisible = startSeen || forkSeen;
  markerNav.toggleAttribute('data-visible', markersVisible);
  markerNav.setAttribute('aria-hidden', String(!markersVisible));
}
syncMarkers();
refreshPath();
const adventureController = bindStoryAdventure(book, saved, {
  current: () => spreads[current].dataset.spreadId!, persist: persistReading, routeChanged: () => { refreshPath(); void showSpread(current, false); },
  advance: () => { void advance(); },
  itemTransferred: (itemId, delivered) => {
    if (delivered) recordMemory('give:' + itemId);
    storyMissions.filter(mission => mission.completion.type === 'item-delivered' && mission.completion.itemId === itemId).forEach(mission => setStoryMissionComplete(mission.id, delivered)); },
  message: toast,
});
async function advance() {
  if (turning) return;
  adventureController?.beforeNext();
  await showSpread(current + 1);
}
let turning = false;
let font = Number.isInteger(preferences.font) ? Math.min(3, Math.max(-1, preferences.font!)) : 0;
const stackedReader = () => matchMedia('(max-width: 940px)').matches;
let toastTimer: ReturnType<typeof setTimeout>;
function toast(message: string) {
  clearTimeout(toastTimer);
  query('[data-toast]').textContent = message;
  query('[data-toast]').classList.add('visible');
  toastTimer = setTimeout(() => query('[data-toast]').classList.remove('visible'), 2600);
}
function prepareIllustrations(index: number) {
  for (const spread of spreads.slice(Math.max(0, index - 1), index + 3)) {
    spread.querySelectorAll('img').forEach(image => {
      image.loading = 'eager';
      void image.decode().catch(() => {});
    });
  }
}
function syncMusicFocalPoints() {
  for (const zoom of all<HTMLElement>('.illustration-zoom[data-zoom="pulse"][data-music-source-x]')) {
    const image = zoom.querySelector<HTMLImageElement>(':scope > img');
    const width = zoom.clientWidth;
    const height = zoom.clientHeight;
    const sourceX = Number(zoom.dataset.musicSourceX);
    const sourceY = Number(zoom.dataset.musicSourceY);
    if (!image?.naturalWidth || !image.naturalHeight || !width || !height || !Number.isFinite(sourceX) || !Number.isFinite(sourceY)) continue;
    const coverScale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const renderedWidth = image.naturalWidth * coverScale;
    const renderedHeight = image.naturalHeight * coverScale;
    const cropX = (renderedWidth - width) / 2;
    const cropY = (renderedHeight - height) / 2;
    const focusX = Math.min(1, Math.max(0, (sourceX * renderedWidth - cropX) / width));
    const focusY = Math.min(1, Math.max(0, (sourceY * renderedHeight - cropY) / height));
    zoom.style.setProperty('--music-focus-x', focusX * 100 + '%');
    zoom.style.setProperty('--music-focus-y', focusY * 100 + '%');
  }
}
const musicResizeObserver = new ResizeObserver(syncMusicFocalPoints);
for (const zoom of all<HTMLElement>('.illustration-zoom[data-zoom="pulse"][data-music-source-x]')) {
  musicResizeObserver.observe(zoom);
  zoom.querySelector(':scope > img')?.addEventListener('load', syncMusicFocalPoints);
}
window.addEventListener('resize', syncMusicFocalPoints, { passive: true });
async function showSpread(index: number, persist = true, scrollOnMobile = true, animateInitial = false, fast = false) {
  if (turning) return;
  const previous = current;
  const target = Math.max(0, Math.min(spreads.length - 1, index));
  if (persist && target === current) return;
  const animate = !night.checked && (persist || animateInitial) && target !== previous && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forward = target > previous;
  const mobile = stackedReader();
  let leaf: HTMLElement | null = null;
  let stationary: HTMLElement | null = null;
  if (animate && !mobile) {
    turning = true;
    prepareIllustrations(target);
    await Promise.all(Array.from(spreads[target].querySelectorAll('img')).map(image => image.decode().catch(() => {})));
    const clone = (element: Element) => {
      const copy = element.cloneNode(true) as HTMLElement;
      copy.removeAttribute('id');
      copy.removeAttribute('hidden');
      copy.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      copy.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
      return copy;
    };
    leaf = document.createElement('div');
    leaf.className = 'turn-leaf' + (forward ? '' : ' turn-backwards');
    leaf.setAttribute('aria-hidden', 'true');
    const front = document.createElement('div');
    front.className = 'turn-face turn-front';
    const back = document.createElement('div');
    back.className = 'turn-face turn-reverse';
    front.append(clone(spreads[previous].querySelector(forward ? '.book-copy' : '.book-picture')!));
    back.append(clone(spreads[target].querySelector(forward ? '.book-picture' : '.book-copy')!));
    stationary = clone(spreads[previous].querySelector(forward ? '.book-picture' : '.book-copy')!);
    stationary.classList.add('turn-stationary');
    stationary.style.left = forward ? '0' : '50%';
    book.append(stationary);
    leaf.append(front, back);
    book.append(leaf);
    book.dataset.turning = '';
    book.setAttribute('aria-busy', 'true');
  }
  current = target;
  book.dispatchEvent(new CustomEvent('cuentos:page-changed'));
  prepareIllustrations(current);
  book.dataset.direction = current < previous ? 'back' : 'forward';
  spreads.forEach((spread, position) => {
    spread.hidden = position !== current;
    if (position === current) spread.dataset.active = '';
    else delete spread.dataset.active;
  });
  syncMusicFocalPoints();
  const first = current === 0;
  const last = current === spreads.length - 1;
  all<HTMLButtonElement>('[data-book-previous], [data-book-corner-previous]').forEach(button => { button.disabled = first; });
  all<HTMLButtonElement>('[data-first-page]').forEach(button => { button.disabled = first; });
  all<HTMLButtonElement>('[data-book-next], [data-book-corner-next]').forEach(button => { button.disabled = last; });
  query('[data-book-end]').hidden = !last;
  query('[data-page-announcement]').textContent = last ? 'Última hoja. Fin del cuento.' : 'Hoja ' + (current + 1);
  const readingProgress = query('[data-reading-progress]');
  readingProgress.textContent = (current + 1) + '/' + spreads.length;
  readingProgress.setAttribute('aria-label', 'Hoja ' + (current + 1) + ' de ' + spreads.length);
  query('.book-toolbar').style.setProperty('--reading-progress', ((current + 1) / spreads.length * 100) + '%');
  if ((persist || animateInitial) && mobile && scrollOnMobile) {
    book.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (animate) {
      turning = true;
      try {
        await spreads[current].animate([
          { opacity: .35, transform: 'translateX(' + (forward ? 16 : -16) + 'px)' },
          { opacity: 1, transform: 'translateX(0)' },
        ], { duration: fast ? 70 : 180, easing: 'ease-out' }).finished;
      } finally {
        turning = false;
      }
    }
  }
  if (persist) {
    persistReading();
  }
  if (leaf) {
    const direction = forward ? -1 : 1;
    try {
      await leaf.animate([
        { transform: 'rotateY(0deg)' },
        { offset: .42, transform: 'rotateY(' + direction * 65 + 'deg)' },
        { offset: .68, transform: 'rotateY(' + direction * 125 + 'deg)' },
        { transform: 'rotateY(' + direction * 180 + 'deg)' },
      ], { duration: fast ? 120 : 520, easing: 'cubic-bezier(.42,.05,.25,1)', fill: 'forwards' }).finished;
    } finally {
      leaf.remove();
      stationary?.remove();
      delete book.dataset.turning;
      book.removeAttribute('aria-busy');
      turning = false;
    }
  }
  if (last && persist && !saved.finished) {
    if (night.checked) announceEnding();
    saved.finished = true;
    saved.readThrough = true;
    storyMissions.filter(mission => mission.completion.type === 'story-ending').forEach(mission => setStoryMissionComplete(mission.id, true));

    writeStorage(storageKey, saved);
    notifyReadingProgress();
    renderSaved();
  }
}
async function moveToSpread(target: number, scrollOnMobile = true) {
  while (target >= 0 && current !== target && !turning) {
    await showSpread(current + Math.sign(target - current), true, scrollOnMobile, false, true);
  }
}
const navigationType = performance.getEntriesByType('navigation')[0]?.type;
const requestedSpread = navigationType === 'reload' && saved.spreadId
  ? null : new URLSearchParams(location.search).get('hoja');
const resumeSpread = !requestedSpread && (navigationType === 'reload' || location.hash === '#lectura') ? saved.spreadId : undefined;
const initialId = initialStorySpread(pages, adventure, saved, requestedSpread, resumeSpread);
const initialIndex = Math.max(0, spreads.findIndex(spread => spread.dataset.spreadId === initialId));
async function openInitialSpread() {
  for (let index = 1; index <= initialIndex; index++) await showSpread(index, false, true, true, true);
  persistReading();
}
void openInitialSpread();
async function turnFromFooter(forward: boolean) {
  const previous = current;
  if (forward) await advance();
  else await showSpread(current - 1);
  if (current !== previous && book.getBoundingClientRect().top < 0 && !stackedReader()) {
    book.scrollIntoView({ behavior:'instant', block:'start' });
  }
}
all<HTMLButtonElement>('[data-book-next], [data-book-corner-next]').forEach(button => button.addEventListener('click', () => { void turnFromFooter(true); }));
all<HTMLButtonElement>('[data-book-previous], [data-book-corner-previous]').forEach(button => button.addEventListener('click', () => { void turnFromFooter(false); }));
all('[data-first-page]').forEach(button => button.addEventListener('click', async () => {
  if (turning || current === 0) return;
  await moveToSpread(0, false);
}));
forkMarker?.addEventListener('click', async event => {
  event.preventDefault();
  if (turning || !adventure) return;
  const target = spreads.findIndex(spread => spread.dataset.spreadId === (adventure.fork?.spread ?? forkMarker.dataset.markerTarget));
  await moveToSpread(target);
});
query('[data-restart]').addEventListener('click', async () => {
  if (turning) return;
  adventureController?.restart();
  refreshPath();
  await showSpread(0, false);
  persistReading();
  query('#lectura').scrollIntoView({ behavior: night.checked ? 'instant' : 'smooth', block: 'start' });
});
const settings = query<HTMLDialogElement>('[data-settings-dialog]');
document.addEventListener('keydown', event => {
  const target = event.target;
  if (!(target instanceof HTMLElement) || settings.open || document.querySelector('#reader-backpack:popover-open, #mobile-site-menu[open]') || event.altKey || event.ctrlKey || event.metaKey || target.closest('input,textarea,select,button,a,[contenteditable="true"]') || (target !== document.body && !book.contains(target))) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    if (event.key === 'ArrowRight') advance();
    else void showSpread(current - 1);
  }
});
let touchX = 0, touchY = 0;
book.addEventListener('touchstart', event => {
  touchX = event.changedTouches[0].clientX;
  touchY = event.changedTouches[0].clientY;
}, { passive: true });
book.addEventListener('touchend', event => {
  const dx = event.changedTouches[0].clientX - touchX;
  const dy = event.changedTouches[0].clientY - touchY;
  if ((event.target as HTMLElement)?.closest('button,a,input') || document.querySelector('#reader-backpack:popover-open')) return;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    if (dx < 0) advance();
    else void showSpread(current - 1);
  }
}, { passive: true });
function renderSaved() {
  all('[data-save]').forEach(button => button.setAttribute('aria-pressed', String(Boolean(saved.saved))));
  all('[data-save-label]').forEach(label => { label.textContent = saved.saved ? 'Guardado' : 'Guardar'; });
  const readBadge = document.querySelector<HTMLElement>('[data-read-badge]');
  if (readBadge) readBadge.hidden = !saved.finished;
}
renderSaved();
all('[data-save]').forEach(button => button.addEventListener('click', () => {
  saved.saved = !saved.saved; writeStorage(storageKey, saved); renderSaved();
  toast(saved.saved ? 'Guardado para volver cuando quieras.' : 'Cuento retirado de los guardados.');
}));
all('[data-settings]').forEach(button => button.addEventListener('click', () => settings.showModal()));
query('[data-close-settings]').addEventListener('click', () => settings.close());
settings.addEventListener('click', event => {
  if (event.target !== settings) return;
  const box = settings.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) settings.close();
});
function applyPreferences() {
  document.documentElement.style.setProperty('--reading-size', (20 + font * 2) / 16 + 'rem');
  document.documentElement.dataset.readingLayout = stackedReader() ? 'stacked' : 'spread';
  query('[data-font-label]').textContent = ['Pequeño', 'Normal', 'Grande', 'Muy grande', 'Extra grande'][font + 1];
  all<HTMLButtonElement>('[data-font]').forEach(button => { button.disabled = Number(button.dataset.font) < 0 ? font === -1 : font === 3; });
}
window.addEventListener('resize', () => {
  document.documentElement.dataset.readingLayout = stackedReader() ? 'stacked' : 'spread';
}, { passive: true });
applyPreferences();
all('[data-font]').forEach(button => button.addEventListener('click', () => {
  font = Math.min(3, Math.max(-1, font + Number(button.dataset.font)));
  saveFontPreference(font); applyPreferences();
}));
function setFocus(enabled: boolean) {
  if (document.body.classList.contains('focus-mode') === enabled) return;
  if (enabled) {
    const backpack = document.querySelector<HTMLElement>('#reader-backpack');
    if (backpack?.matches(':popover-open')) backpack.hidePopover();
  }
  document.body.classList.toggle('focus-mode', enabled);
  query('[data-focus]').setAttribute('aria-pressed', String(enabled));
  query('[data-exit-focus]').hidden = !enabled;
  document.getElementById('lectura')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (enabled) query('[data-exit-focus]').focus({ preventScroll: true });
  else {
    const focusToggle = query<HTMLElement>('[data-focus]');
    (focusToggle.getClientRects().length ? focusToggle : book).focus({ preventScroll: true });
  }
}
query('[data-focus]').addEventListener('click', () => setFocus(!document.body.classList.contains('focus-mode')));
query('[data-exit-focus]').addEventListener('click', () => setFocus(false));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !settings.open) setFocus(false); });
