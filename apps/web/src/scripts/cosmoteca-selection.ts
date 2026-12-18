let selected: HTMLButtonElement | undefined;

function showResearch(button: HTMLButtonElement, open: boolean) {
  button.setAttribute('aria-pressed', String(open));
  button.closest('.planet-orbit')?.classList.toggle('is-selected', open);
  const empty = document.querySelector<HTMLElement>('[data-research-empty]');
  if (empty) empty.hidden = open;
  for (const world of document.querySelectorAll<HTMLElement>('[data-research-world]')) {
    world.hidden = !open || world.dataset.researchWorld !== button.dataset.worldSlug;
  }
}

function showPlanetPreview(slug?: string) {
  const preview = document.querySelector<HTMLElement>('[data-planet-preview]');
  if (preview) preview.hidden = !slug;
  for (const card of document.querySelectorAll<HTMLElement>('[data-preview-card]')) {
    card.hidden = !slug || card.dataset.previewCard !== slug;
  }
}

function writeWorldQuery(slug?: string) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set('mundo', slug);
  else url.searchParams.delete('mundo');
  history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
}

function selectWorld(slug: string, focus = false) {
  const button = [...document.querySelectorAll<HTMLButtonElement>('.planet-world')]
    .find(planet => planet.dataset.worldSlug === slug);
  if (!button) return false;
  if (selected && selected !== button) showResearch(selected, false);
  selected = button;
  showResearch(button, true);
  showPlanetPreview(button.dataset.worldSlug);
  if (focus) button.focus({ preventScroll: true });
  return true;
}

for (const planet of document.querySelectorAll<HTMLButtonElement>('.planet-world')) {
  planet.addEventListener('click', () => {
    const alreadySelected = selected === planet;
    if (selected) showResearch(selected, false);
    selected = alreadySelected ? undefined : planet;
    if (selected) showResearch(selected, true);
    showPlanetPreview(selected?.dataset.worldSlug);
    writeWorldQuery(selected?.dataset.worldSlug);
  });
}

document.querySelector<HTMLButtonElement>('[data-planet-next]')?.addEventListener('click', () => {
  const knownPlanets = [...document.querySelectorAll<HTMLButtonElement>('.planet-world')];
  if (!knownPlanets.length) return;
  const currentIndex = selected ? knownPlanets.indexOf(selected) : -1;
  const next = knownPlanets[(currentIndex + 1) % knownPlanets.length];
  if (selected && selected !== next) showResearch(selected, false);
  selected = next;
  showResearch(next, true);
  showPlanetPreview(next.dataset.worldSlug);
  writeWorldQuery(next.dataset.worldSlug);
});

const requestedWorld = new URLSearchParams(window.location.search).get('mundo');
if (!requestedWorld || !selectWorld(requestedWorld)) {
  const defaultWorld = document.querySelector<HTMLButtonElement>('.planet-world')?.dataset.worldSlug;
  if (defaultWorld && selectWorld(defaultWorld)) writeWorldQuery(defaultWorld);
}

document.querySelector('.cosmoteca-solar')?.addEventListener('keydown', event => {
  if (!(event instanceof KeyboardEvent) || event.key !== 'Escape' || !selected) return;
  showResearch(selected, false);
  showPlanetPreview();
  selected.focus();
  selected = undefined;
  writeWorldQuery();
});
