type SavedReading = { saved?: boolean; finished?: boolean; spreadId?: string };
const query = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends HTMLElement>(selector: string) => Array.from(document.querySelectorAll<T>(selector));
function readStorage<T>(key: string, fallback: T): T {
  try { const result = JSON.parse(localStorage.getItem(key) ?? 'null'); return result && typeof result === 'object' && !Array.isArray(result) ? result : fallback; }
  catch { return fallback; }
}
function writeStorage(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function saveFontPreference(fontSize: number) {
  const latest = readStorage<{ theme?: string; font?: number }>('cuentos:preferencias', {});
  writeStorage('cuentos:preferencias', { ...latest, font: fontSize });
}
const storageKey = 'cuentos:libro:' + document.body.dataset.storyId + ':' + document.body.dataset.storyVersion;
const saved = readStorage<SavedReading>(storageKey, {});
const preferences = readStorage<{ theme?: string; font?: number }>('cuentos:preferencias', {});
const spreads = all<HTMLElement>('[data-spread]');
const book = query('[data-book]');
let current = 0;
let turning = false;
let font = Number.isInteger(preferences.font) ? Math.min(3, Math.max(-1, preferences.font!)) : 0;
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
async function showSpread(index: number, persist = true) {
  if (turning) return;
  const previous = current;
  const target = Math.max(0, Math.min(spreads.length - 1, index));
  if (persist && target === current) return;
  const animate = persist && target !== previous && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forward = target > previous;
  const mobile = matchMedia('(max-width: 600px)').matches;
  let leaf: HTMLElement | null = null;
  let stationary: HTMLElement | null = null;
  if (animate) {
    turning = true;
    prepareIllustrations(target);
    await Promise.all(Array.from(spreads[target].querySelectorAll('img')).map(image => image.decode().catch(() => {})));
    const clone = (element: Element) => {
      const copy = element.cloneNode(true) as HTMLElement;
      copy.removeAttribute('id');
      copy.querySelectorAll('[id]').forEach(child => child.removeAttribute('id'));
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      copy.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
      return copy;
    };
    leaf = document.createElement('div');
    leaf.className = 'turn-leaf' + (forward ? '' : ' turn-backwards') + (mobile ? ' turn-mobile' : '');
    leaf.setAttribute('aria-hidden', 'true');
    const front = document.createElement('div');
    front.className = 'turn-face turn-front';
    const back = document.createElement('div');
    back.className = 'turn-face turn-reverse';
    if (mobile) {
      front.append(clone(spreads[previous]));
      back.append(clone(spreads[target]));
    } else {
      front.append(clone(spreads[previous].querySelector(forward ? '.book-copy' : '.book-picture')!));
      back.append(clone(spreads[target].querySelector(forward ? '.book-picture' : '.book-copy')!));
      stationary = clone(spreads[previous].querySelector(forward ? '.book-picture' : '.book-copy')!);
      stationary.classList.add('turn-stationary');
      stationary.style.left = forward ? '0' : '50%';
      book.append(stationary);
    }
    leaf.append(front, back);
    book.style.minHeight = book.offsetHeight + 'px';
    book.append(leaf);
    book.dataset.turning = '';
    book.setAttribute('aria-busy', 'true');
  }
  current = target;
  prepareIllustrations(current);
  book.dataset.direction = current < previous ? 'back' : 'forward';
  spreads.forEach((spread, position) => {
    spread.hidden = position !== current;
    if (position === current) spread.dataset.active = '';
    else delete spread.dataset.active;
  });
  const first = current === 0;
  const last = current === spreads.length - 1;
  all<HTMLButtonElement>('[data-previous], [data-mobile-previous]').forEach(button => { button.disabled = first; });
  all<HTMLButtonElement>('[data-next], [data-mobile-next]').forEach(button => { button.disabled = last; });
  const mobileNext = document.querySelector<HTMLElement>('[data-mobile-next-label]');
  if (mobileNext) mobileNext.textContent = last ? 'Fin' : 'Siguiente';
  query('[data-book-end]').hidden = !last;
  query('[data-page-announcement]').textContent = last ? 'Última hoja. Fin del cuento.' : 'Hoja ' + (current + 1);
  if (persist) {
    saved.spreadId = spreads[current].dataset.spreadId;
    writeStorage(storageKey, saved);
    query('[data-resume]').hidden = true;
  }
  if (leaf) {
    const direction = forward ? -1 : 1;
    try {
      await leaf.animate([
        { transform: 'rotateY(0deg)' },
        { offset: .42, transform: 'rotateY(' + direction * 65 + 'deg)' },
        { offset: .68, transform: 'rotateY(' + direction * 125 + 'deg)' },
        { transform: 'rotateY(' + direction * 180 + 'deg)' },
      ], { duration: 950, easing: 'cubic-bezier(.42,.05,.25,1)', fill: 'forwards' }).finished;
    } finally {
      leaf.remove();
      stationary?.remove();
      delete book.dataset.turning;
      book.removeAttribute('aria-busy');
      book.style.minHeight = '';
      turning = false;
    }
  }
}
const requestedSpread = new URLSearchParams(location.search).get('hoja');
const initialSpread = spreads.findIndex(spread => spread.dataset.spreadId === requestedSpread);
showSpread(initialSpread >= 0 ? initialSpread : 0, false);
all('[data-next], [data-mobile-next]').forEach(button => button.addEventListener('click', () => showSpread(current + 1)));
all('[data-previous], [data-mobile-previous]').forEach(button => button.addEventListener('click', () => showSpread(current - 1)));
const mobileToolbar = query<HTMLElement>('.book-toolbar');
const readingArea = query<HTMLElement>('#lectura');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    mobileToolbar.classList.toggle('outside-reading', !entry.isIntersecting);
  }, { threshold: 0 }).observe(readingArea);
}
query('[data-restart]').addEventListener('click', async () => {
  await showSpread(0);
  query('#lectura').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
const settings = query<HTMLDialogElement>('[data-settings-dialog]');
document.addEventListener('keydown', event => {
  if (settings.open || event.altKey || event.ctrlKey || event.metaKey || (event.target as HTMLElement)?.closest('input,textarea,select')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    showSpread(current + (event.key === 'ArrowRight' ? 1 : -1));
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
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) showSpread(current + (dx < 0 ? 1 : -1));
}, { passive: true });
const resumeIndex = spreads.findIndex(spread => spread.dataset.spreadId === saved.spreadId);
if (resumeIndex > 0 && !saved.finished) {
  query('[data-resume]').hidden = false;
  query('[data-resume-go]').addEventListener('click', () => showSpread(resumeIndex));
}
function renderSaved() {
  all('[data-save]').forEach(button => button.setAttribute('aria-pressed', String(Boolean(saved.saved))));
  query('[data-save-label]').textContent = saved.saved ? 'Guardado' : 'Guardar';
  query('[data-finish]').setAttribute('aria-pressed', String(Boolean(saved.finished)));
  query('[data-finish-label]').textContent = saved.finished ? '¡Un cuento más!' : 'Lo hemos leído';
  query('[data-finish-note]').textContent = saved.finished ? 'Ya forma parte de vuestra pequeña biblioteca.' : 'Un cuento más para guardar juntos.';
}
renderSaved();
all('[data-save]').forEach(button => button.addEventListener('click', () => {
  saved.saved = !saved.saved; writeStorage(storageKey, saved); renderSaved();
  toast(saved.saved ? 'Guardado para volver cuando quieras.' : 'Cuento retirado de los guardados.');
}));
query('[data-finish]').addEventListener('click', () => {
  saved.finished = !saved.finished;
  if (saved.finished) saved.saved = true;
  writeStorage(storageKey, saved); renderSaved();
  toast(saved.finished ? '¡Una historia para recordar!' : 'Listo para volver a leer.');
});
all('[data-settings]').forEach(button => button.addEventListener('click', () => settings.showModal()));
query('[data-close-settings]').addEventListener('click', () => settings.close());
settings.addEventListener('click', event => {
  if (event.target !== settings) return;
  const box = settings.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) settings.close();
});
function applyPreferences() {
  document.documentElement.style.setProperty('--reading-size', (20 + font * 2) / 16 + 'rem');
  query('[data-font-label]').textContent = ['Pequeño', 'Normal', 'Grande', 'Muy grande', 'Extra grande'][font + 1];
  all<HTMLButtonElement>('[data-font]').forEach(button => { button.disabled = Number(button.dataset.font) < 0 ? font === -1 : font === 3; });
}
applyPreferences();
all('[data-font]').forEach(button => button.addEventListener('click', () => {
  font = Math.min(3, Math.max(-1, font + Number(button.dataset.font)));
  saveFontPreference(font); applyPreferences();
}));
function setFocus(enabled: boolean) {
  document.body.classList.toggle('focus-mode', enabled);
  query('[data-focus]').setAttribute('aria-pressed', String(enabled));
  query('[data-exit-focus]').hidden = !enabled;
  document.getElementById('lectura')?.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (enabled) query('[data-exit-focus]').focus({ preventScroll: true });
}
query('[data-focus]').addEventListener('click', () => setFocus(!document.body.classList.contains('focus-mode')));
query('[data-exit-focus]').addEventListener('click', () => setFocus(false));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !settings.open) setFocus(false); });
