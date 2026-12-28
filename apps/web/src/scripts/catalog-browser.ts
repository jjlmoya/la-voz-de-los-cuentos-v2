import { progress } from '../lib/progress';
import { activeCork, normalizeWorkshop, workshopStorageKey, legacyWorkshopKey } from '../lib/workshop-profiles.mjs';
import { craftProjects, craftStorageKey, normalizeJourney, upgradeCraftJourneys } from '../lib/craft-projects.mjs';
import { readGuideJourney, guideJourneyKey } from '../lib/legacy-journey.mjs';
import { matchesCatalogSearch, workshopCategories } from '../lib/workshop-catalog.mjs';

for (const browser of document.querySelectorAll<HTMLElement>('[data-catalog-browser]')) {
  const search = browser.querySelector<HTMLInputElement>('[data-catalog-search]');
  const cards = [...browser.querySelectorAll<HTMLElement>('[data-workshop-card]')];
  const filters = [...browser.querySelectorAll<HTMLAnchorElement>('[data-catalog-filter]')];
  const count = browser.querySelector<HTMLElement>('[data-catalog-count]')!;
  const empty = browser.querySelector<HTMLElement>('[data-catalog-empty]')!;
  const more = browser.querySelector<HTMLButtonElement>('[data-catalog-more]')!;
  const clear = browser.querySelector<HTMLButtonElement>('[data-catalog-clear]')!;
  const searchWrap = browser.querySelector<HTMLElement>('[data-catalog-search-wrap]');
  if (searchWrap) searchWrap.hidden = false;
  function updateJourneys() {
    try {
      const read = (key:string) => JSON.parse(progress.getItem(key) || 'null');
      let legacy = null;
      try { legacy = JSON.parse(localStorage.getItem(legacyWorkshopKey) || 'null'); } catch {}
      const cork = activeCork(normalizeWorkshop(read(workshopStorageKey), legacy));
      const featured = upgradeCraftJourneys(read(craftStorageKey + ':' + cork.id));
      for (const card of cards) {
        const id = card.dataset.guideId!;
        const project = craftProjects.find(p => p.guideId === id);
        const total = project ? project.steps.length : Number(card.dataset.guideCount);
        const count = project ? normalizeJourney(featured[project.id], project).completed.length :
          readGuideJourney(read(guideJourneyKey(cork.id, id)), total).completed.length;
        const badge = card.querySelector<HTMLElement>('[data-card-journey]')!;
        badge.hidden = count === 0;
        badge.textContent = count + ' de ' + total + ' pasos';
        card.querySelector<HTMLElement>('[data-card-journey-action]')!.textContent =
          count === total ? 'Ver resultado' : count ? 'Continuar' : 'Ver tutorial';
      }
    } catch { /* The catalog remains usable when storage is unavailable. */ }
  }
  updateJourneys();
  window.addEventListener('pageshow', updateJourneys);
  window.addEventListener('storage', updateJourneys);
  const pageSize = 12;
  let query = '', category = '', page = 1;

  function readUrl() {
    const params = new URL(location.href).searchParams;
    query = search ? (params.get('q') ?? '').slice(0, 100) : '';
    const requested = params.get('categoria') ?? '';
    category = filters.length && workshopCategories.some(item => item.id === requested) ? requested : '';
    const requestedPage = Number(params.get('pagina'));
    page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, Math.ceil(cards.length / pageSize)) : 1;
    if (search) search.value = query;
  }
  function urlFor(nextCategory = category) {
    const url = new URL(location.href);
    const set = (key:string, value:string) => value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
    set('q', query.trim());
    set('categoria', nextCategory);
    set('pagina', page > 1 ? String(page) : '');
    return url;
  }
  function render() {
    const matches = cards.filter(card => (!category || card.dataset.categoryId === category) &&
      matchesCatalogSearch(card.dataset.search ?? '', query));
    const maxPage = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(page, maxPage);
    const visible = new Set(matches.slice(0, page * pageSize));
    cards.forEach(card => { card.hidden = !visible.has(card); });
    const shown = visible.size;
    count.textContent = matches.length > shown
      ? 'Mostrando ' + shown + ' de ' + matches.length + ' tutoriales'
      : matches.length + (matches.length === 1 ? ' tutorial' : ' tutoriales');
    empty.hidden = matches.length > 0;
    more.hidden = shown >= matches.length;
    more.textContent = 'Mostrar ' + Math.min(pageSize, matches.length - shown) + ' más';
    filters.forEach(link => {
      const id = link.dataset.catalogFilter ?? '';
      if (id === category) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      const target = urlFor(id);
      target.searchParams.delete('pagina');
      link.href = target.pathname + target.search;
    });
  }
  search?.addEventListener('input', () => {
    query = search.value.slice(0, 100);
    page = 1;
    history.replaceState(history.state, '', urlFor());
    render();
  });
  filters.forEach(link => link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    category = link.dataset.catalogFilter ?? '';
    page = 1;
    history.pushState(history.state, '', urlFor());
    render();
  }));
  more.addEventListener('click', () => {
    const previouslyVisible = cards.filter(card => !card.hidden);
    page++;
    history.pushState(history.state, '', urlFor());
    render();
    if (more.hidden) cards.find(card => !card.hidden && !previouslyVisible.includes(card))?.focus();
  });
  clear.addEventListener('click', () => {
    query = ''; category = ''; page = 1;
    if (search) search.value = '';
    history.pushState(history.state, '', urlFor());
    render();
    search?.focus();
  });
  window.addEventListener('popstate', () => { readUrl(); render(); });
  readUrl();
  render();
}
