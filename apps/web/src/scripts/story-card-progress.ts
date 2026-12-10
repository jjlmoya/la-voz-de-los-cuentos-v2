type SavedReading = { finished?: boolean; spreadId?: string; furthestSpread?: number };

function savedReading(key: string): SavedReading | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved as SavedReading : null;
  } catch { return null; }
}

function discovered(id: string) {
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try { if (window[storageName].getItem(`cuentos:especie:${id}`) === '1') return true; }
    catch {}
  }
  return false;
}

function renderCard(card: HTMLElement) {
  const key = card.dataset.readingKey;
  if (!key) return;
  const saved = savedReading(key);
  const spreadIds = (card.dataset.spreadIds ?? '').split(' ').filter(Boolean);
  const total = Number(card.dataset.totalSpreads) || spreadIds.length;
  const current = saved?.spreadId ? spreadIds.indexOf(saved.spreadId) : -1;
  const furthest = Math.max(current, Number.isInteger(saved?.furthestSpread) ? saved!.furthestSpread! : -1);
  const percent = saved?.finished ? 100 : furthest >= 0 && total > 0 ? Math.min(99, Math.round(((furthest + 1) / total) * 100)) : 0;
  const state = saved?.finished ? 'leído' : percent > 0 ? 'en marcha' : 'sin empezar';
  const title = card.dataset.storyTitle ?? 'Cuento';
  card.dataset.readingState = state;
  const progressBar = card.querySelector<HTMLElement>('.story-progress-track');
  if (progressBar) {
    progressBar.setAttribute('aria-valuenow', String(percent));
    const fill = progressBar.firstElementChild as HTMLElement | null;
    if (fill) fill.style.width = `${percent}%`;
  }
  const seal = card.querySelector<HTMLElement>('[data-story-read]');
  if (seal) seal.hidden = !saved?.finished;

  const ids = (card.dataset.discoveryIds ?? '').split(' ').filter(Boolean);
  const count = ids.filter(discovered).length;
  const collectionComplete = ids.length > 0 && count === ids.length;
  const stars = card.querySelector<HTMLElement>('.story-discovery-stars');
  if (stars) {
    stars.classList.toggle('is-complete', collectionComplete);
    stars.setAttribute('aria-label', `${count} de ${ids.length} descubrimientos encontrados${collectionComplete ? ', colección completa' : ''}`);
    const countLabel = stars.querySelector<HTMLElement>('[data-discovery-count]');
    if (countLabel) countLabel.textContent = String(count);
  }
  const discoveryDescription = ids.length === 0 ? 'Este cuento no tiene descubrimientos.' : `${count} de ${ids.length} descubrimientos encontrados.`;
  const readingDescription = `Lectura de «${title}»: ${percent} por ciento, ${state}.`;
  card.setAttribute('aria-label', `${readingDescription} ${discoveryDescription}`);
}

function refresh() {
  document.querySelectorAll<HTMLElement>('[data-story-progress]').forEach(renderCard);
}

refresh();
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', refresh);
window.addEventListener('cuentos:reading-progress', refresh);
window.addEventListener('cuentos:species-discovered', refresh);
