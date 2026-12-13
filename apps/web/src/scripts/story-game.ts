import type { GameOptions } from '@gamebob/nora-violin';
import kingPoses from '@gamebob/the-kings-trousers/assets/poses.png?url';
import kingVega from '@gamebob/the-kings-trousers/assets/vega.png?url';
import kingDuel from '@gamebob/the-kings-trousers/assets/duel.png?url';
import kingFinale from '@gamebob/the-kings-trousers/assets/finale.png?url';
import kingCast from '@gamebob/the-kings-trousers/assets/cast.png?url';
import kingRiver from '@gamebob/the-kings-trousers/assets/river.png?url';
import kingViews from '@gamebob/the-kings-trousers/assets/views.png?url';
import kingProps from '@gamebob/the-kings-trousers/assets/props.png?url';
import { readerInventory } from '../lib/reader-inventory';
import { recordDiscovery } from '../lib/world-progress';
type GameHandle = { destroy(): void; pause(): void };
const loaders: Record<string, () => Promise<{ createGame: (options: GameOptions) => GameHandle }>> = {
  'nora-violin': async () => {
    const [runtime] = await Promise.all([import('@gamebob/nora-violin'), import('@gamebob/nora-violin/styles.css')]);
    return runtime;
  },
  'the-kings-trousers': async () => {
    const [runtime] = await Promise.all([import('@gamebob/the-kings-trousers'), import('@gamebob/the-kings-trousers/styles.css')]);
    return runtime as unknown as { createGame: (options: GameOptions) => GameHandle };
  },
};
document.querySelectorAll<HTMLElement>('[data-story-game]').forEach(portal => {
  const launch = portal.querySelector<HTMLButtonElement>('[data-game-launch]')!;
  const invitation = portal.querySelector<HTMLElement>('[data-game-invitation]')!;
  const content = portal.querySelector<HTMLElement>('[data-game-content]')!;
  const mount = portal.querySelector<HTMLElement>('[data-game-mount]')!;
  const status = portal.querySelector<HTMLElement>('[data-game-status]')!;
  const locked = portal.querySelector<HTMLElement>('[data-game-locked]');
  const unlocked = portal.querySelector<HTMLElement>('[data-game-unlocked]');
  const requiredItem = portal.dataset.requiresItem;
  const requiredStory = portal.dataset.requiresStory;
  const requiredStoryVersion = portal.dataset.requiresStoryVersion;
  const hasFinishedStory = () => {
    if (!requiredStory) return true;
    if (!requiredStoryVersion) return false;
    try {
      const reading = JSON.parse(localStorage.getItem(`cuentos:libro:${requiredStory}:${requiredStoryVersion}`) ?? 'null');
      return reading?.finished === true && reading?.saved === true;
    } catch { return false; }
  };
  const isAvailable = () => (!requiredItem || readerInventory().list().some(item => item.id === requiredItem)) && hasFinishedStory();
  const refreshAvailability = () => {
    const available = isAvailable();
    portal.dataset.locked = String(!available);
    if (locked) locked.hidden = available;
    if (unlocked) unlocked.hidden = !available;
  };
  let game: GameHandle | undefined, token = 0;
  let locale: 'es' | 'en' = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'es';
  try { const saved = localStorage.getItem('cuentos:juegos:idioma'); if (saved === 'en' || saved === 'es') locale = saved; } catch {}
  const mountGame = (runtime: { createGame: (options: GameOptions) => GameHandle }) => {
    game?.destroy();
    const progressKey = `cuentos:${portal.dataset.story}:${portal.dataset.gameId}:v1`;
    if (portal.dataset.runtime === 'the-kings-trousers') {
      let save = null;
      let completed = 0;
      try {
        save = JSON.parse(localStorage.getItem(`${progressKey}:save`) ?? 'null');
        completed = Number(localStorage.getItem(`${progressKey}:completed`) ?? 0);
      } catch {}
      game = (runtime.createGame as unknown as (options: Record<string, unknown>) => GameHandle)({
        root: mount,
        locale,
        assets: { poses: kingPoses, vega: kingVega, duel: kingDuel, finale: kingFinale, cast: kingCast, river: kingRiver, views: kingViews, props: kingProps },
        save,
        completed,
        onSave(value: unknown) {
          try {
            if (value === null) localStorage.removeItem(`${progressKey}:save`);
            else localStorage.setItem(`${progressKey}:save`, JSON.stringify(value));
            return true;
          } catch { return false; }
        },
        onProgress(value: number) {
          try { localStorage.setItem(`${progressKey}:completed`, String(value)); } catch {}
          if (value >= 6) recordDiscovery('games', portal.dataset.gameId!);
        },
        onSettings(prefs: { locale: 'es' | 'en' }) {
          locale = prefs.locale;
          try { localStorage.setItem('cuentos:juegos:idioma', locale); } catch {}
        },
      });
      return;
    }
    game = runtime.createGame({ root: mount, locale, progressKey, storage: {
      load(key: string) { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } },
      save(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
    }, onComplete() { recordDiscovery('games', portal.dataset.gameId!); }, onLocaleChange(next) { locale = next; try { localStorage.setItem('cuentos:juegos:idioma', next); } catch {} mountGame(runtime); } });
  };
  const close = () => { token++; game?.destroy(); game = undefined; content.hidden = true; invitation.hidden = false; launch.disabled = false; launch.focus({ preventScroll: true }); };
  launch.addEventListener('click', async () => {
    if (!isAvailable()) { refreshAvailability(); return; }
    const attempt = ++token; launch.disabled = true; status.textContent = 'Preparando el juego…';
    try {
      const loader = loaders[portal.dataset.runtime ?? ''];
      if (!loader) throw new Error('Unsupported game');
      const runtime = await loader();
      if (attempt !== token) return;
      if (!isAvailable()) { refreshAvailability(); launch.disabled = false; status.textContent = ''; return; }
      invitation.hidden = true; content.hidden = false;
      mountGame(runtime);
      status.textContent = ''; portal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch { game?.destroy(); game = undefined; content.hidden = true; invitation.hidden = false; status.textContent = 'No se ha podido abrir. Puedes intentarlo otra vez.'; launch.disabled = false; }
  });
  portal.querySelector('[data-game-close]')!.addEventListener('click', close);
  window.addEventListener('cuentos:inventory-changed', refreshAvailability);
  window.addEventListener('storage', refreshAvailability);
  window.addEventListener('pageshow', refreshAvailability);
  window.addEventListener('cuentos:reading-progress', refreshAvailability);
  refreshAvailability();
  window.addEventListener('pagehide', () => { token++; game?.destroy(); }, { once: true });
});
