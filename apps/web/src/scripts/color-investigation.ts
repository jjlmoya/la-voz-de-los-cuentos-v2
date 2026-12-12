import { recordDiscovery } from '../lib/world-progress';
import type { GameHandle } from '@gamebob/entre-colores';

document.querySelectorAll<HTMLElement>('[data-research-world]').forEach(world => {
  const picker = world.querySelector<HTMLElement>('[data-investigation-picker]');
  const panel = world.querySelector<HTMLElement>('[data-color-investigation]');
  const launch = world.querySelector<HTMLButtonElement>('[data-open-color]');
  const close = world.querySelector<HTMLButtonElement>('[data-close-color]');
  const mount = world.querySelector<HTMLElement>('[data-entre-colores-mount]');
  const message = world.querySelector<HTMLElement>('[data-entre-colores-status]');
  if (!picker || !panel || !launch || !close || !mount || !message) return;
  let game: GameHandle | undefined;
  let generation = 0;
  const syncVisibility = () => {
    if (document.hidden || panel.closest('[hidden]')) game?.pause();
    else game?.resume();
  };
  const visibility = new MutationObserver(syncVisibility);
  visibility.observe(world, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', syncVisibility);
  let locale: 'es' | 'en' = 'es';
  try {
    const saved = localStorage.getItem('cuentos:juegos:idioma');
    if (saved === 'en') locale = 'en';
  } catch { /* Optional preferences. */ }

  function showCompletion() {
    let complete = false;
    try { complete = localStorage.getItem('lvc-cosmoteca:pendaria:color') === 'complete'; } catch {}
    world.querySelectorAll<HTMLElement>('[data-color-status], [data-color-choice-status]').forEach(status => {
      status.dataset.state = complete ? 'complete' : 'incomplete';
      status.querySelector('span')!.textContent = complete ? 'Completado' : 'Sin completar';
    });
  }

  launch.addEventListener('click', async () => {
    const attempt = ++generation;
    launch.disabled = true;
    picker.hidden = true;
    panel.hidden = false;
    message.textContent = 'Preparando Entre colores…';
    try {
      const [runtime] = await Promise.all([import('@gamebob/entre-colores'), import('@gamebob/entre-colores/styles.css')]);
      if (attempt !== generation) return;
      function mountGame() {
        game?.destroy();
        game = runtime.createGame({
          root: mount!, locale, progressKey: 'cuentos:pendaria:entre-colores:v1',
          storage: {
            load(key) { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } },
            save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
          },
          onLocaleChange(next) {
            locale = next;
            try { localStorage.setItem('cuentos:juegos:idioma', next); } catch {}
            mountGame();
          },
          onComplete() {
            try { localStorage.setItem('lvc-cosmoteca:pendaria:color', 'complete'); } catch {}
            recordDiscovery('games', 'entre-colores');
            showCompletion();
          },
        });
      }
      mountGame();
      syncVisibility();
      message.textContent = '';
    } catch {
      message.textContent = 'No se ha podido abrir el juego. Vuelve a Investigaciones e inténtalo otra vez.';
    } finally { launch.disabled = false; }
  });
  close.addEventListener('click', () => {
    generation++;
    game?.destroy(); game = undefined;
    panel.hidden = true; picker.hidden = false;
    launch.focus({ preventScroll: true });
  });
  world.querySelectorAll('[data-research-tab]').forEach(tab => tab.addEventListener('click', () => {
    const explore = (tab as HTMLElement).dataset.researchTab === 'explore';
    if (explore && !panel.hidden) game?.resume();
    else game?.pause();
  }));
  window.addEventListener('pagehide', event => {
    if (event.persisted) game?.pause();
    else {
      generation++; game?.destroy(); game = undefined;
      visibility.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !panel.hidden && !panel.closest('[hidden]')) game?.resume();
  });
  showCompletion();
});
