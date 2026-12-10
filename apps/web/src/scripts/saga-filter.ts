export function applySagaFilter(selector: string) {
  const saga = new URLSearchParams(location.search).get('saga');
  if (!saga) return;
  for (const card of document.querySelectorAll<HTMLElement>(selector)) {
    card.classList.toggle('saga-filter-hidden', card.dataset.saga !== saga);
  }
}
