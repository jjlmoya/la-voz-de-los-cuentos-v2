import type { GameOptions } from '@gamebob/nora-violin';
type GameHandle = { destroy(): void; pause(): void };
const loaders: Record<string, () => Promise<{ createGame: (options: GameOptions) => GameHandle }>> = {
  'nora-violin': async () => {
    const [runtime] = await Promise.all([import('@gamebob/nora-violin'), import('@gamebob/nora-violin/styles.css')]);
    return runtime;
  },
};
document.querySelectorAll<HTMLElement>('[data-story-game]').forEach(portal => {
  const launch = portal.querySelector<HTMLButtonElement>('[data-game-launch]')!;
  const invitation = portal.querySelector<HTMLElement>('[data-game-invitation]')!;
  const content = portal.querySelector<HTMLElement>('[data-game-content]')!;
  const mount = portal.querySelector<HTMLElement>('[data-game-mount]')!;
  const status = portal.querySelector<HTMLElement>('[data-game-status]')!;
  let game: GameHandle | undefined, token = 0;
  let locale: 'es' | 'en' = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'es';
  try { const saved = localStorage.getItem('cuentos:juegos:idioma'); if (saved === 'en' || saved === 'es') locale = saved; } catch {}
  const mountGame = (runtime: { createGame: (options: GameOptions) => GameHandle }) => {
    game?.destroy();
    game = runtime.createGame({ root: mount, locale, progressKey: `cuentos:${portal.dataset.story}:${portal.dataset.gameId}:v1`, storage: {
      load(key: string) { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } },
      save(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
    }, onLocaleChange(next) { locale = next; try { localStorage.setItem('cuentos:juegos:idioma', next); } catch {} mountGame(runtime); } });
  };
  const close = () => { token++; game?.destroy(); game = undefined; document.body.classList.remove('story-game-open'); content.hidden = true; invitation.hidden = false; launch.disabled = false; launch.focus({ preventScroll: true }); };
  launch.addEventListener('click', async () => {
    const attempt = ++token; launch.disabled = true; status.textContent = 'Preparando el juego…';
    try {
      const loader = loaders[portal.dataset.runtime ?? ''];
      if (!loader) throw new Error('Unsupported game');
      const runtime = await loader();
      if (attempt !== token) return;
      invitation.hidden = true; content.hidden = false; document.body.classList.add('story-game-open');
      mountGame(runtime);
      status.textContent = ''; portal.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch { game?.destroy(); game = undefined; document.body.classList.remove('story-game-open'); content.hidden = true; invitation.hidden = false; status.textContent = 'No se ha podido abrir. Puedes intentarlo otra vez.'; launch.disabled = false; }
  });
  portal.querySelector('[data-game-close]')!.addEventListener('click', close);
  window.addEventListener('pagehide', () => { token++; game?.destroy(); document.body.classList.remove('story-game-open'); }, { once: true });
});
