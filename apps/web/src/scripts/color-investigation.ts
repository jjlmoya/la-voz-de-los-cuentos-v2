import { progress } from '../lib/progress.ts';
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
  const progressKey = 'cuentos:pendaria:entre-colores:v1';
  let levelsCompleted = 0;
  try {
    const saved = JSON.parse(progress.getItem(progressKey) ?? 'null');
    if (Number.isInteger(saved?.levelsCompleted)) levelsCompleted = Math.max(0, Math.min(5, saved.levelsCompleted));
  } catch { /* A fresh expedition also works without storage. */ }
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
    const saved = progress.getItem('cuentos:juegos:idioma');
    if (saved === 'en') locale = 'en';
  } catch { /* Optional preferences. */ }

  function showCompletion() {
    const complete = levelsCompleted === 5;
    const percent = levelsCompleted * 20;
    world.querySelector('[data-research-progress]')?.setAttribute('aria-valuenow', String(percent));
    world.querySelector('[data-research-ring]')?.setAttribute('stroke-dasharray', `${percent} 100`);
    world.querySelector('[data-research-ring]')?.setAttribute('opacity', percent > 0 ? '1' : '0');
    const number = world.querySelector<HTMLElement>('[data-research-percent]');
    if (number?.firstChild) number.firstChild.textContent = String(percent);
    const evidence = world.querySelector('[data-research-evidence]');
    if (evidence) evidence.textContent = `${levelsCompleted} de 5 expediciones`;
    world.querySelectorAll<HTMLElement>('[data-research-sample]').forEach((sample, index) => { sample.dataset.found = String(index < levelsCompleted); });
    const action = world.querySelector('[data-research-action]');
    if (action) action.textContent = complete ? 'Volver a explorar' : levelsCompleted > 0 ? 'Continuar' : 'Investigar';
    world.querySelectorAll<HTMLElement>('[data-color-status], [data-color-choice-status]').forEach(status => {
      status.dataset.state = complete ? 'complete' : 'incomplete';
      status.querySelector('span')!.textContent = `${percent}% descubierto`;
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
          root: mount!, locale, progressKey,
          storage: {
            load(key) { try { return JSON.parse(progress.getItem(key) ?? 'null'); } catch { return null; } },
            save(key, value) {
              try { progress.setItem(key, JSON.stringify(value)); } catch {}
              if (key === progressKey && value && typeof value === 'object' && 'levelsCompleted' in value && Number.isInteger(value.levelsCompleted)) {
                levelsCompleted = Math.max(0, Math.min(5, value.levelsCompleted as number));
                showCompletion();
              }
            },
          },
          onLocaleChange(next, nextGame) {
            locale = next;
            try { progress.setItem('cuentos:juegos:idioma', next); } catch {}
            if (nextGame) game = nextGame;
          },
          onComplete() {
            try { progress.setItem('lvc-cosmoteca:pendaria:color', 'complete'); } catch {}
            recordDiscovery('games', 'finalizador:juego:entre-colores');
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
